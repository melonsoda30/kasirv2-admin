import { isCancelledError } from "@tanstack/react-query";
import { clearAdminData, queryClient } from "./query-client";

const endpoint = "https://license.dhcsupplement.co.id/API/login.php";
const storageKey = "licensehub-admin-session-v1";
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
  const isFormData = body instanceof FormData;
  let response: Response;
  try {
    response = await fetch(endpoint + "?action=" + action, {
      method: "POST",
      credentials: "omit",
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(12_000),
      headers: {
        Accept: "application/json",
        ...(body && !isFormData && { "Content-Type": "application/json" }),
        ...(bearer && { Authorization: "Bearer " + bearer }),
      },
      body: isFormData ? body : body && JSON.stringify(body),
    });
  } catch {
    throw new AuthError("Server login tidak dapat dihubungi. Coba lagi.");
  }
  const payload: unknown = await response.json().catch(() => null);
  if (response.status === 401)
    throw new AuthError(
      action === "login"
        ? "Username atau kata sandi salah."
        : "Sesi berakhir. Silakan masuk kembali.",
      401,
    );
  if (response.status === 429)
    throw new AuthError(
      "Terlalu banyak percobaan. Tunggu beberapa saat lalu coba lagi.",
      429,
    );
  if (response.status >= 500)
    throw new AuthError(
      "Server login sedang tidak tersedia. Coba lagi nanti.",
      response.status,
    );
  if (!response.ok || !isRecord(payload) || payload.status !== "success") {
    throw new AuthError(
      "Permintaan autentikasi tidak dapat diproses.",
      response.status,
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
    sessionVersion++;
    refreshToken = storedToken;
    replaceCachedSession(null);
    clearAdminData();
  }
  const token = refreshToken;
  if (!token) return null;
  const session = cachedSession();
  if (
    session &&
    queryClient.getQueryState(sessionKey)?.fetchStatus !== "fetching" &&
    session.accessToken !== rejectedToken &&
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
          storeRefreshToken(next.refreshToken);
          return next;
        } catch (error) {
          if (version !== sessionVersion || token !== refreshToken)
            return cachedSession();
          if (!(error instanceof AuthError) || error.status !== 401) throw error;
          storeRefreshToken(null);
          return null;
        }
      },
    });
  } catch (error) {
    if (isCancelledError(error)) return cachedSession();
    throw error;
  }
}

export async function getActiveAdmin(
  rejectedToken?: string,
): Promise<AdminIdentity | null> {
  return (await getSession(rejectedToken))?.admin ?? null;
}

export async function getAdminAccessToken(rejectedToken?: string) {
  return (await getSession(rejectedToken))?.accessToken ?? null;
}

export function getSessionVersion() {
  return sessionVersion;
}

export function discardAdminSession(rejectedToken: string) {
  if (cachedSession()?.accessToken !== rejectedToken) return;
  storeRefreshToken(null);
  replaceCachedSession(null);
}

async function revokeSession(token: string) {
  await authRequest("logout", undefined, token).catch(() => {});
}

export async function endSession() {
  const session = cachedSession();
  const token =
    session && session.expiresAt > Date.now()
      ? session.accessToken
      : refreshToken;
  sessionVersion++;
  storeRefreshToken(null);
  replaceCachedSession(null);
  clearAdminData();
  if (token) await revokeSession(token);
}

export function adminRoleLabel(role: string) {
  if (role === "owner") return "Pemilik";
  if (role === "admin") return "Administrator";
  return role;
}
