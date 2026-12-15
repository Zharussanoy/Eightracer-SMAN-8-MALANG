import "server-only";
import { NextRequest } from "next/server";
import { AuthError, authResponse, clearSession, sessionToken } from "./backend-auth";
import { b4UnauthorizedError } from "./b4-session";

export async function readBackendAlumni(request: NextRequest, path: string) {
  const token = sessionToken(request);
  if (!token) throw new AuthError(401, "Silakan masuk dengan akun sekolah.");
  // Path hanya dibentuk route server, bukan URL dari browser.
  if (!/^\/study-tracer\?/.test(path) && !/^\/alumni\/[1-9]\d*\/timeline$/.test(path) && !/^\/jejak-alumni(?:\?[a-zA-Z0-9%_=&+.-]*|\/[1-9]\d*)?$/.test(path)) throw new AuthError(422, "Alamat data alumni tidak valid.");
  let base: URL;
  try { base = new URL(process.env.API_BASE_URL || process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_BASE_URL || ""); }
  catch { throw new AuthError(503, "Layanan belum tersedia. Silakan coba beberapa saat lagi."); }
  if (!["https:", "http:"].includes(base.protocol) || base.username || base.password || base.search || base.hash) throw new AuthError(503, "Layanan belum tersedia. Silakan coba beberapa saat lagi.");
  let response: Response;
  try { response = await fetch(`${base.href.replace(/\/+$/, "")}${path}`, {
    headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
    cache: "no-store", redirect: "error", signal: AbortSignal.timeout(35_000),
  }); } catch { throw new AuthError(503, "Data alumni belum dapat dimuat. Silakan coba beberapa saat lagi."); }
  const payload: unknown = await response.json().catch(() => null);
  const body = payload && typeof payload === "object" && !Array.isArray(payload)
    ? payload as Record<string, unknown> : {};
  // Some local PHP server responses carry Laravel's unauthenticated payload
  // with a 200 status. Never pass that envelope to the alumni data parser.
  if (response.status === 401 || body.message === "Unauthenticated.") {
    throw await b4UnauthorizedError(token, "Layanan alumni menolak permintaan ini, tetapi sesi akunmu masih aktif.");
  }
  if (!response.ok) throw new AuthError(response.status >= 500 ? 503 : response.status,
    response.status === 401 ? "Sesi telah berakhir. Silakan masuk lagi."
      : response.status === 403 ? "Akun ini tidak memiliki izin membaca data alumni pada layanan ini."
      : response.status === 404 ? "Data alumni tidak ditemukan atau tidak diizinkan."
      : response.status === 422 ? "Periksa kembali isian filter alumni."
      : response.status === 429 ? "Terlalu banyak permintaan. Tunggu sebelum mencoba lagi."
      : "Layanan alumni belum tersedia.");
  if (payload === null) throw new AuthError(502, "Data alumni belum dapat dimuat. Silakan coba lagi.");
  return payload;
}
export function alumniFailure(error: unknown, request: NextRequest) {
  const status = error instanceof AuthError ? error.status : 502;
  const response = authResponse({ message: error instanceof AuthError ? error.message : "Data belum dapat dimuat. Silakan coba lagi.",
    ...(status === 401 ? { session_expired: true } : {}) }, status);
  return status === 401 ? clearSession(response, request) : response;
}
