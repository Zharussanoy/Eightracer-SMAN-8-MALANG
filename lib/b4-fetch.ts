import { getToken } from "@/lib/shared-token";

/** Use the same-origin B4 proxy with the active shared login session. */
export function b4Fetch(path: string, options: RequestInit = {}): Promise<Response> {
  if (!/^\/api\/(?:b4(?:\/|\?)|auth\/me(?:\?|$))/.test(path)) {
    throw new Error("Alamat layanan B4 tidak valid.");
  }
  const headers = new Headers(options.headers);
  const token = getToken();
  if (token && token.length <= 8192 && !/[\s,]/.test(token)) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  return fetch(path, { ...options, headers, credentials: "same-origin", redirect: "error" });
}
