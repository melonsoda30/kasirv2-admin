const endpoint = "https://license.dhcsupplement.co.id/API/login";
const storageKey = "licensehub-admin-session-v1";
const refreshWindow = 30_000;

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

let session: Session | null = null;
let sessionVersion = 0;
let refreshToken = readStoredToken() ?? null;
let storageWritable = true;
let refreshing: {
  token: string;
  promise: Promise<AdminIdentity | null>;
} | null = null;

function saveSession(next: Session | null) {
  session = next;
  refreshToken = next?.refreshToken ?? null;
  try {
    if (refreshToken) sessionStorage.setItem(storageKey, refreshToken);
    else sessionStorage.removeItem(storageKey);
  } catch {
    storageWritable = false;
  }
}

async function authRequest(
  action: "login" | "refresh" | "logout",
  body?: Record<string, string>,
  bearer?: string,
): Promise<unknown> {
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
        ...(body && { "Content-Type": "application/json" }),
        ...(bearer && { Authorization: "Bearer " + bearer }),
      },
      body: body ? JSON.stringify(body) : undefined,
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
    const next = readSessionResponse(
      await authRequest("login", {
        username: String(fields.get("username") ?? ""),
        password: String(fields.get("password") ?? ""),
      }),
    );
    sessionVersion++;
    saveSession(next);
  } finally {
    fields.delete("password");
  }
}

export async function getActiveAdmin(rejectedToken?: string): Promise<AdminIdentity | null> {
  const storedToken = storageWritable ? readStoredToken() : undefined;
  if (storedToken !== undefined && storedToken !== refreshToken) {
    session = null;
    refreshToken = storedToken;
  }
  const token = refreshToken;
  if (!token) return null;
  if (session && session.accessToken !== rejectedToken && session.expiresAt > Date.now() + refreshWindow)
    return session.admin;
  if (refreshing?.token !== token) {
    const promise = authRequest("refresh", { refresh_token: token })
      .then((data) => {
        const next = readSessionResponse(data);
        if (refreshToken === token) saveSession(next);
        else void revokeSession(next.accessToken);
        return session?.admin ?? null;
      })
      .catch((error: unknown) => {
        if (error instanceof AuthError && error.status === 401) {
          if (refreshToken === token) saveSession(null);
          return session?.admin ?? null;
        }
        throw error;
      })
      .finally(() => {
        if (refreshing?.token === token) refreshing = null;
      });
    refreshing = { token, promise };
  }
  return refreshing.promise;
}

export async function getAdminAccessToken(rejectedToken?: string) {
  await getActiveAdmin(rejectedToken);
  return session?.accessToken ?? null;
}

export function getSessionVersion() {
  return sessionVersion;
}

export function discardAdminSession(rejectedToken: string) {
  if (session?.accessToken === rejectedToken) saveSession(null);
}

async function revokeSession(token: string) {
  await authRequest("logout", undefined, token).catch(() => {});
}

export async function endSession() {
  const token =
    session && session.expiresAt > Date.now()
      ? session.accessToken
      : refreshToken;
  sessionVersion++;
  saveSession(null);
  if (token) await revokeSession(token);
}

export function adminRoleLabel(role: string) {
  if (role === "owner") return "Pemilik";
  if (role === "admin") return "Administrator";
  return role;
}
