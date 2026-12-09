/** Reuse the same-origin HttpOnly session; bearer tokens never enter browser code. */
export function b4Fetch(path: string, options: RequestInit = {}): Promise<Response> {
  if (!/^\/api\/(?:b4(?:\/|\?)|auth\/me(?:\?|$))/.test(path)) {
    throw new Error("Alamat layanan B4 tidak valid.");
  }
  const headers = new Headers(options.headers);
  headers.delete("Authorization");
  headers.delete("authorization");
  return fetch(path, { ...options, headers, credentials: "same-origin", redirect: "error" });
}
