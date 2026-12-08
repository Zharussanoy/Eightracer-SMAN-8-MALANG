import { ApiError } from "./api";
import { loginIdentifier } from "./auth";
import type { AuthUser } from "@/context/UserContext";

/** Accept the shared /me envelope and the existing school API projection. */
export function normalizeSharedAuthUser(payload: unknown): AuthUser {
  const outer = payload && typeof payload === "object" ? payload as Record<string,unknown> : {};
  const row = outer.user && typeof outer.user === "object" ? outer.user as Record<string,unknown> : outer;
  if (!Number.isSafeInteger(row.id) || Number(row.id) <= 0 || !["administrator","guru","siswa"].includes(String(row.role))) throw new Error("Respons identitas akun belum sesuai kontrak.");
  const name = typeof row.nama_lengkap === "string" ? row.nama_lengkap : typeof row.full_name === "string" ? row.full_name : row.username;
  const username = typeof row.username === "string" ? row.username : typeof row.email === "string" ? row.email : name;
  if (typeof username !== "string" || !username.trim() || typeof name !== "string" || !name.trim()) throw new Error("Identitas akun belum lengkap.");
  return { ...row, id:Number(row.id), username, nama_lengkap:name, role:row.role as AuthUser["role"], profil:row.profil && typeof row.profil === "object" ? row.profil as AuthUser["profil"] : null };
}

export async function sharedSignIn(username: string, password: string) {
  const identifier = loginIdentifier(username);
  if (!identifier) throw new ApiError("Masukkan email yang valid atau NISN 10 digit.", 422);

  let response: Response;
  try {
    response = await fetch("/api/auth/login", {
      method: "POST", credentials: "same-origin", cache: "no-store",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ ...identifier, password }),
      signal: AbortSignal.timeout(20_000),
    });
  } catch (error) {
    throw new ApiError("Login belum dapat diproses saat ini. Silakan coba lagi beberapa saat.", 0);
  }

  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const outer = payload && typeof payload === "object" ? payload as Record<string, unknown> : {};
    const errors = outer.errors && typeof outer.errors === "object" ? outer.errors as Record<string, string[]> : undefined;
    const firstFieldError = errors ? Object.values(errors)[0]?.[0] : undefined;
    const message = response.status >= 500
      ? "Login belum dapat diproses saat ini. Silakan coba lagi beberapa saat."
      : firstFieldError ?? (typeof outer.message === "string" ? outer.message : "Login gagal. Periksa kembali email atau NISN dan kata sandi.");
    throw new ApiError(message, response.status, errors, payload);
  }
  const outer = payload && typeof payload === "object" ? payload as Record<string, unknown> : {};
  if (!outer.user) throw new ApiError("Layanan akun mengembalikan data pengguna yang tidak valid.", 502, undefined, payload);
  return { user:normalizeSharedAuthUser(payload), expiresAt:typeof outer.expires_at === "string" ? outer.expires_at : null };
}
