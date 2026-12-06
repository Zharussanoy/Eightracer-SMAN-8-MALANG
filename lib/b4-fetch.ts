import { getToken } from "./shared-token";

/** Reuse the active shared login; never send its token to a supplied external URL. */
export function b4Fetch(path: string, options: RequestInit = {}): Promise<Response> {
  if (!/^\/api\/(?:b4(?:\/|\?)|auth\/me(?:\?|$))/.test(path)) {
    throw new Error("Alamat layanan B4 tidak valid.");
  }
  const token = getToken();
  if (!token) return fetch(path, { ...options, credentials:"same-origin", redirect:"error" });
  const headers = new Headers(options.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  return fetch(path, { ...options, headers, credentials: "same-origin", redirect: "error" });
}
