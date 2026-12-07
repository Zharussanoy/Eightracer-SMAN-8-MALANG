import { api, ApiError } from "./api";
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
  let payload: { user?: unknown; token?: unknown };
  const identifier = loginIdentifier(username);
  const body = identifier ?? { username:username.trim() };
  const signal = AbortSignal.timeout(20_000);
  try { payload = await api.post("/login", { ...body, password }, { signal }); }
  catch (error) {
    // Older shared BE may require username instead of the school email/NISN contract.
    // Only its explicit missing-field validation permits this same-account retry.
    if (!(error instanceof ApiError) || error.status !== 422 || !identifier || !error.errors?.username) throw error;
    payload = await api.post("/login", { username:username.trim(), password }, { signal });
  }
  if (typeof payload.token !== "string" || !payload.token) throw new Error("Sesi login belum diterima dari layanan akun.");
  return { token:payload.token, user:normalizeSharedAuthUser(payload) };
}
