import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { isApiUser, type ApiUser } from "@/lib/auth";

export const SESSION_COOKIE = "eightracer_session";

export class AuthError extends Error {
  constructor(public status: number, message: string, public errors: Record<string, string[]> = {}) {
    super(message);
  }
}

/** An explicit shared-login token always takes precedence over a legacy B4 cookie. */
export function sessionToken(request: NextRequest): string | undefined {
  const header = request.headers.get("authorization");
  if (header !== null) {
    const match = /^Bearer ([^\s,]{1,8192})$/i.exec(header);
    return match?.[1];
  }
  return request.cookies.get(SESSION_COOKIE)?.value;
}

export function authResponse(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status, headers: { "Cache-Control": "no-store, private", Pragma: "no-cache", Vary: "Cookie, Authorization" },
  });
}

export function cookieOptions(request: NextRequest) {
  const hostname = new URL(`${request.nextUrl.protocol}//${request.headers.get("host") ?? request.nextUrl.host}`).hostname;
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(hostname);
  return {
    httpOnly: true, sameSite: "lax" as const, path: "/",
    secure: request.nextUrl.protocol === "https:" || (process.env.NODE_ENV === "production" && !local),
  };
}

export function clearSession(response: NextResponse, request: NextRequest) {
  response.cookies.set(SESSION_COOKIE, "", { ...cookieOptions(request), maxAge: 0 });
  return response;
}

export function checkMutation(request: NextRequest) {
  const origin = request.headers.get("origin");
  // NextURL menormalkan 127.0.0.1 menjadi localhost; browser tetap mengirim Host aslinya.
  const host = request.headers.get("host") ?? request.nextUrl.host;
  const expectedOrigin = `${request.nextUrl.protocol}//${host}`;
  if ((origin !== null && origin !== expectedOrigin) || request.headers.get("sec-fetch-site") === "cross-site") {
    throw new AuthError(403, "Permintaan login harus berasal dari aplikasi ini.");
  }
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    throw new AuthError(415, "Permintaan harus menggunakan JSON.");
  }
}

export function userFromBackend(payload: unknown): ApiUser {
  const outer = payload && typeof payload === "object" ? payload as Record<string, unknown> : {};
  let row = outer;
  for (let depth = 0; depth < 4; depth += 1) {
    const data = row.data && typeof row.data === "object" && !Array.isArray(row.data) ? row.data as Record<string, unknown> : null;
    const nested = row.user && typeof row.user === "object" && !Array.isArray(row.user) ? row.user as Record<string, unknown>
      : data?.user && typeof data.user === "object" && !Array.isArray(data.user) ? data.user as Record<string, unknown>
      : data && data.id !== undefined && data.role !== undefined ? data : null;
    if (!nested || nested === row) break;
    row = nested;
  }
  const data = outer.data && typeof outer.data === "object" && !Array.isArray(outer.data) ? outer.data as Record<string, unknown> : {};
  const profileValue = row.profil ?? row.profile ?? row.siswa ?? row.guru ?? row.administrator;
  const profile = profileValue && typeof profileValue === "object" && !Array.isArray(profileValue)
    ? profileValue as Record<string, unknown> : {};
  const firstText = (...values: unknown[]) => values.find((value): value is string => typeof value === "string" && value.trim().length > 0);
  const optionalBoolean = (value: unknown) => value === undefined ? undefined
    : typeof value === "boolean" ? value
    : value === 1 || value === "1" || value === "true" ? true
    : value === 0 || value === "0" || value === "false" ? false : false;
  const rawRole = firstText(row.role, row.backend_role, row.user_role, outer.role)?.trim().toLowerCase();
  const role = rawRole === "admin" ? "administrator" : rawRole === "student" ? "siswa"
    : rawRole === "teacher" ? "guru" : rawRole;
  const verified = typeof row.email_verified === "boolean" ? row.email_verified
    : Object.prototype.hasOwnProperty.call(row, "email_verified_at") ? row.email_verified_at !== null && row.email_verified_at !== "" : false;
  const user = { ...row,
    role,
    full_name: firstText(row.full_name, row.nama_lengkap, row.name, profile.nama_lengkap, row.username),
    email: typeof row.email === "string" || row.email === null ? row.email
      : typeof profile.email === "string" ? profile.email : null,
    // Absence of a grant is not proof of permission or verification.
    email_verified: verified,
    account_active: optionalBoolean(row.account_active),
    school_provisioned: optionalBoolean(row.school_provisioned),
    password_change_recommended: optionalBoolean(row.password_change_recommended),
    school_staff: optionalBoolean(row.school_staff),
    school_role: typeof row.school_role === "string" || row.school_role === null ? row.school_role : null,
  };
  if (!isApiUser(user)) throw new AuthError(502, "Informasi akun belum dapat dimuat. Silakan coba lagi.");
  // Hanya proyeksi akun yang diperlukan UI; jangan teruskan token atau data tambahan.
  return {
    id: user.id, full_name: user.full_name, email: user.email,
    role: user.role, email_verified: user.email_verified,
    school_staff: user.school_staff, school_role: user.school_role,
    account_active: user.account_active, school_provisioned: user.school_provisioned,
    password_change_recommended: user.password_change_recommended,
  };
}

export async function backendAuth(path: "/login" | "/me" | "/logout", options: { body?: unknown; token?: string } = {}) {
  const configured = process.env.API_BASE_URL || process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!configured) throw new AuthError(503, "Layanan belum tersedia. Silakan coba beberapa saat lagi.");
  let base: URL;
  try { base = new URL(configured); } catch { throw new AuthError(503, "Layanan belum tersedia. Silakan coba beberapa saat lagi."); }
  if (!["http:", "https:"].includes(base.protocol) || base.username || base.password || base.search || base.hash) {
    throw new AuthError(503, "Layanan belum tersedia. Silakan coba beberapa saat lagi.");
  }
  const headers = new Headers({ Accept: "application/json" });
  if (options.token) headers.set("Authorization", `Bearer ${options.token}`);
  if (options.body !== undefined) headers.set("Content-Type", "application/json");
  let response: Response;
  try {
    response = await fetch(`${base.href.replace(/\/+$/, "")}${path}`, {
      method: path === "/me" ? "GET" : "POST", headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      cache: "no-store", redirect: "error", signal: AbortSignal.timeout(35_000),
    });
  } catch {
    throw new AuthError(503, "Layanan belum dapat dihubungi. Silakan coba beberapa saat lagi.");
  }
  const payload: unknown = await response.json().catch(() => null);
  if (response.ok && (payload === null || typeof payload !== "object" || Array.isArray(payload))) {
    throw new AuthError(502, "Layanan akun belum dapat memproses permintaan. Silakan coba lagi beberapa saat.");
  }
  if (!response.ok) {
    const object = payload && typeof payload === "object" ? payload as Record<string, unknown> : {};
    const errors: Record<string, string[]> = {};
    if (object.errors && typeof object.errors === "object") {
      for (const [field, value] of Object.entries(object.errors)) {
        if (["email", "nisn", "password"].includes(field) && Array.isArray(value)) {
          errors[field] = value.filter((item): item is string => typeof item === "string");
        }
      }
    }
    const fallback = response.status === 429
      ? "Terlalu banyak percobaan. Tunggu sebelum mencoba kembali."
      : response.status >= 500
        ? "Layanan akun belum dapat memproses permintaan. Silakan coba lagi beberapa saat."
        : path === "/me"
          ? response.status === 401
            ? "Sesi telah berakhir. Silakan masuk lagi."
            : "Akun belum dapat diverifikasi. Silakan coba lagi beberapa saat."
          : "Permintaan login tidak dapat diproses.";
    throw new AuthError(response.status >= 500 ? 503 : response.status,
      response.status < 500 && typeof object.message === "string" ? object.message : fallback, errors);
  }
  return payload;
}

export function authFailure(error: unknown) {
  if (error instanceof AuthError) return authResponse({ message: error.message, errors: error.errors }, error.status);
  return authResponse({ message: "Permintaan autentikasi tidak dapat diproses. Silakan coba lagi." }, 500);
}
