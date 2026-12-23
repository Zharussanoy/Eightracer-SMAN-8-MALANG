/**
 * Klien API Eightracer (Laravel + Sanctum Bearer Token).
 *
 * Base URL dapat diubah lewat NEXT_PUBLIC_API_URL (mis. di .env.local):
 *   NEXT_PUBLIC_API_URL=http://localhost:8000/api
 */

const BACKEND_API_BASE_URL = (
  process.env.API_BASE_URL ?? process.env.NEXT_PUBLIC_API_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000/api"
).replace(/\/+$/, "");

/** Browser requests stay on the app origin; the Next route forwards them to Laravel. */
export const API_BASE_URL = "/api/backend";

/** Origin backend (tanpa /api) — dipakai untuk URL file storage bila backend mengembalikan path relatif. */
export const API_ORIGIN = BACKEND_API_BASE_URL.replace(/\/api$/, "");

export { getToken, setToken } from "./shared-token";
import { getToken, setToken } from "./shared-token";

export class ApiError extends Error {
  status: number;
  /** Pesan validasi Laravel: { field: ["pesan", ...] } */
  errors?: Record<string, string[]>;
  data?: unknown;

  constructor(message: string, status: number, errors?: Record<string, string[]>, data?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
    this.data = data;
  }
}

type Query = Record<string, string | number | boolean | null | undefined>;

export interface RequestOptions {
  query?: Query;
  /** Objek biasa dikirim sebagai JSON; FormData dikirim apa adanya (multipart). */
  body?: unknown;
  signal?: AbortSignal;
}

function buildUrl(path: string, query?: Query): string {
  let url: URL;
  try {
    const appOrigin = typeof window !== "undefined" ? window.location.origin : "http://localhost";
    url = new URL(`${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`, appOrigin);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.search || url.hash) throw new Error("Invalid API URL");
  } catch {
    throw new ApiError("Layanan belum siap. Silakan coba lagi beberapa saat.", 0);
  }
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url.toString();
}

async function request<T>(
  method: string,
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };

  let body: BodyInit | undefined;
  if (options.body instanceof FormData) {
    body = options.body; // browser mengatur Content-Type + boundary sendiri
  } else if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(options.body);
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path, options.query), {
      method,
      headers,
      body,
      credentials: "same-origin",
      cache: "no-store",
      signal: options.signal,
    });
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if ((err as Error)?.name === "AbortError") throw err;
    throw new ApiError(
      "Layanan belum dapat dihubungi. Silakan coba lagi beberapa saat.",
      0
    );
  }

  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    const payload = (data && typeof data === "object" ? data : {}) as {
      message?: string;
      errors?: Record<string, string[]>;
    };

    if (response.status === 401) {
      // Sesi cookie kedaluwarsa / tidak valid.
      setToken(null);
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("eightracer:unauthorized"));
      }
    }

    // Jangan tampilkan detail server, kode status, atau konfigurasi internal
    // kepada pengguna pada kegagalan layanan.
    const serviceUnavailable = response.status >= 500;
    const firstFieldError = !serviceUnavailable && payload.errors
      ? Object.values(payload.errors)[0]?.[0]
      : undefined;
    throw new ApiError(
      serviceUnavailable
        ? "Layanan belum dapat memproses permintaan. Silakan coba lagi beberapa saat."
        : firstFieldError ?? payload.message ?? "Permintaan belum berhasil. Silakan coba lagi.",
      response.status,
      serviceUnavailable ? undefined : payload.errors,
      data
    );
  }

  return data as T;
}

export async function apiRequest<T = unknown>(
  path: string,
  options?: RequestOptions & { method?: string }
): Promise<T> {
  const method = options?.method ?? "GET";
  return request<T>(method, path, options);
}

export const api = {
  get: <T>(path: string, options?: RequestOptions) => request<T>("GET", path, options),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>("POST", path, { ...options, body }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>("PUT", path, { ...options, body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) => request<T>("PATCH", path, { ...options, body }),
  delete: <T>(path: string, options?: RequestOptions) => request<T>("DELETE", path, options),
};

/** Ubah path storage relatif menjadi URL absolut bila perlu. */
export function resolveFileUrl(url?: string | null): string | null {
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;
  return `${API_ORIGIN}/${url.replace(/^\/+/, "")}`;
}

/** Ambil pesan error yang ramah pengguna dari error apa pun. */
export function getErrorMessage(err: unknown, fallback = "Terjadi kesalahan. Silakan coba lagi."): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof Error) return err.message;
  return fallback;
}

export function isApiConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_BASE_URL);
}

export function clearToken(): void {
  setToken(null);
}

export interface ApiFetchOptions extends RequestInit {
  token?: string | null;
  params?: Record<string, string | number | boolean | null | undefined>;
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { token: explicitToken, params, ...fetchOptions } = options;
  const token = explicitToken ?? getToken(path);
  const isFormData = typeof FormData !== "undefined" && fetchOptions.body instanceof FormData;

  let res: Response;
  try {
    res = await fetch(buildUrl(path, params), {
      ...fetchOptions,
      credentials: "same-origin",
      headers: (() => {
        const headers = new Headers(fetchOptions.headers);
        headers.set("Accept", headers.get("Accept") || "application/json");
        if (!isFormData && !headers.has("Content-Type")) {
          headers.set("Content-Type", "application/json");
        }
        if (token && !headers.has("Authorization")) {
          headers.set("Authorization", `Bearer ${token}`);
        }
        return headers;
      })(),
    });
  } catch (err) {
    if ((err as Error)?.name === "AbortError") throw err;
    throw new ApiError("Layanan belum dapat dihubungi. Silakan coba lagi beberapa saat.", 0);
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const message = res.status >= 500
      ? "Layanan belum dapat memproses permintaan. Silakan coba lagi beberapa saat."
      : (err as { message?: string }).message || "Permintaan belum berhasil. Silakan coba lagi.";
    throw new ApiError(message, res.status);
  }

  return res.json();
}
