import { isCancelledError } from "@tanstack/react-query";
import axios from "axios";
import { createApiClient } from "./api-client";
import { apiBaseUrl } from "./api-config";
import { clearAdminData, queryClient } from "./query-client";

const authClient = createApiClient();
const storageKey = import.meta.env.MODE === "production"
  ? "licensehub-admin-session-v1"
  : `licensehub-admin-session-v1:${import.meta.env.MODE}:${apiBaseUrl}`;
const refreshWindow = 30_000;
const sessionKey = ["auth", "session"] as const;

queryClient.setQueryDefaults(sessionKey, {
  gcTime: Infinity,
  networkMode: "always",
  staleTime: 0,
});

export type AdminIdentity = {
  username: string;
  fullname: string;
  email: string;
  role: string;
};

type Session = {
  admin: AdminIdentity;
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
};

class AuthError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.status = status;
  }
}

authClient.interceptors.response.use(undefined, (error: unknown) => {
  if (axios.isCancel(error) || !axios.isAxiosError(error)) throw error;
  const status = error.response?.status;
  if (status === undefined) {
    throw new AuthError("Server login tidak dapat dihubungi. Coba lagi.");
  }
  if (status === 401) {
    throw new AuthError(
      error.config?.params?.action === "login"
        ? "Username atau kata sandi salah."
        : "Sesi berakhir. Silakan masuk kembali.",
      status,
    );
  }
  if (status === 429) {
    throw new AuthError("Terlalu banyak percobaan. Tunggu beberapa saat lalu coba lagi.", status);
  }
  if (status >= 500) {
    throw new AuthError("Server login sedang tidak tersedia. Coba lagi nanti.", status);
  }
  throw new AuthError("Permintaan autentikasi tidak dapat diproses.", status);
});

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readAdmin(value: unknown): AdminIdentity | null {
  if (
    !isRecord(value) ||
    typeof value.username !== "string" ||
    !value.username ||
    typeof value.role !== "string" ||
    !value.role
  )
    return null;
  return {
    username: value.username,
    fullname:
      typeof value.fullname === "string"
        ? value.fullname.trim() || value.username
        : value.username,
    email: typeof value.email === "string" ? value.email : "",
    role: value.role,
  };
}

function readStoredToken() {
  try {
    return sessionStorage.getItem(storageKey);
  } catch {
    return undefined;
  }
}

let sessionVersion = 0;
let refreshToken = readStoredToken() ?? null;
let storageWritable = true;
let sessionExpired = false;
let rejectedAccessToken: string | undefined;
const expirationListeners = new Set<() => void>();

function cachedSession() {
  return queryClient.getQueryData<Session | null>(sessionKey) ?? null;
}

function replaceCachedSession(next: Session | null) {
  // Let an in-flight token rotation finish so its result can be revoked.
  void queryClient.cancelQueries({ queryKey: sessionKey, exact: true });
  queryClient.setQueryData(sessionKey, next);
}

function storeRefreshToken(token: string | null) {
  refreshToken = token;
  try {
    if (refreshToken) sessionStorage.setItem(storageKey, refreshToken);
    else sessionStorage.removeItem(storageKey);
  } catch {
    storageWritable = false;
  }
}

async function authRequest(
  action: "login" | "refresh" | "logout",
  body?: FormData | Record<string, string>,
  bearer?: string,
): Promise<unknown> {
  const { data: payload, status } = await authClient.post<unknown>("/login.php", body, {
    params: { action },
    headers: bearer ? { Authorization: "Bearer " + bearer } : undefined,
  });
  if (!isRecord(payload) || payload.status !== "success") {
    throw new AuthError(
      "Permintaan autentikasi tidak dapat diproses.",
      status,
    );
  }
  return payload.data;
}

function readSessionResponse(data: unknown): Session {
  if (!isRecord(data) || !isRecord(data.token))
    throw new AuthError("Respons login tidak lengkap.");
  const admin = readAdmin(data.admin);
  const expiresIn = Number(data.token.expires_in);
  if (
    !admin ||
    typeof data.token.access_token !== "string" ||
    !data.token.access_token ||
    typeof data.token.refresh_token !== "string" ||
    !data.token.refresh_token ||
    !Number.isFinite(expiresIn) ||
    expiresIn <= 0
  )
    throw new AuthError("Respons login tidak lengkap.");
  return {
    admin,
    accessToken: data.token.access_token,
    refreshToken: data.token.refresh_token,
    expiresAt: Date.now() + expiresIn * 1000,
  };
}

export async function signIn(fields: FormData) {
  try {
    const next = readSessionResponse(await authRequest("login", fields));
    sessionVersion++;
    sessionExpired = false;
    rejectedAccessToken = undefined;
    storeRefreshToken(next.refreshToken);
    replaceCachedSession(next);
    clearAdminData();
  } finally {
    fields.delete("password");
  }
}

async function getSession(rejectedToken?: string): Promise<Session | null> {
  const storedToken = storageWritable ? readStoredToken() : undefined;
  if (storedToken !== undefined && storedToken !== refreshToken) {
    if (storedToken === null) {
      expireAdminSession(sessionVersion);
      return null;
    }
    sessionVersion++;
    sessionExpired = false;
    rejectedAccessToken = undefined;
    refreshToken = storedToken;
    replaceCachedSession(null);
    clearAdminData();
  }
  const token = refreshToken;
  if (!token) return null;
  const session = cachedSession();
  if (rejectedToken && rejectedToken === session?.accessToken) {
    rejectedAccessToken = rejectedToken;
  }
  if (
    session &&
    queryClient.getQueryState(sessionKey)?.fetchStatus !== "fetching" &&
    session.accessToken !== rejectedAccessToken &&
    session.expiresAt > Date.now() + refreshWindow
  )
    return session;

  try {
    return await queryClient.fetchQuery({
      queryKey: sessionKey,
      queryFn: async () => {
        const version = sessionVersion;
        try {
          const next = readSessionResponse(
            await authRequest("refresh", { refresh_token: token }),
          );
          if (version !== sessionVersion || token !== refreshToken) {
            void revokeSession(next.accessToken);
            return cachedSession();
          }
          rejectedAccessToken = undefined;
          storeRefreshToken(next.refreshToken);
          return next;
        } catch (error) {
          if (version !== sessionVersion || token !== refreshToken)
            return cachedSession();
          if (!(error instanceof AuthError) || error.status !== 401) throw error;
          expireAdminSession(version);
          return null;
        }
      },
    });
  } catch (error) {
    if (isCancelledError(error)) return cachedSession();
    throw error;
  }
}

export async function checkAdminSession() {
  try {
    const session = await getSession();
    return {
      admin: session?.admin ?? null,
      reason: !session && sessionExpired ? "expired" as const : undefined,
    };
  } catch {
    return { admin: null, reason: "unavailable" as const };
  }
}

export async function getAdminAccessToken(rejectedToken?: string) {
  return (await getSession(rejectedToken))?.accessToken ?? null;
}

export function getSessionVersion() {
  return sessionVersion;
}

export function discardAdminSession(rejectedToken: string) {
  if (cachedSession()?.accessToken !== rejectedToken) return false;
  return expireAdminSession(sessionVersion);
}

export function subscribeAdminSessionExpired(listener: () => void) {
  expirationListeners.add(listener);
  return () => { expirationListeners.delete(listener); };
}

function expireAdminSession(version: number) {
  if (!clearLocalAdminSession(version)) return false;
  sessionExpired = true;
  for (const listener of expirationListeners) listener();
  return true;
}

async function revokeSession(token: string) {
  await authRequest("logout", undefined, token).catch(() => {});
}

export function clearLocalAdminSession(expectedVersion = sessionVersion) {
  if (expectedVersion !== sessionVersion) return false;
  sessionVersion++;
  sessionExpired = false;
  rejectedAccessToken = undefined;
  storeRefreshToken(null);
  replaceCachedSession(null);
  clearAdminData();
  return true;
}

export async function endSession() {
  const session = cachedSession();
  const token =
    session && session.expiresAt > Date.now()
      ? session.accessToken
      : refreshToken;
  clearLocalAdminSession();
  if (token) await revokeSession(token);
}

export function adminRoleLabel(role: string) {
  if (role === "owner") return "Pemilik";
  if (role === "admin") return "Administrator";
  if (role === "support") return "Support";
  return role;
}
