import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, clearSession } from "@/lib/server/backend-auth";

type RouteContext = { params: Promise<{ segments: string[] }> };

function failure(message: string, status: number) {
  return NextResponse.json({ message }, { status, headers: { "Cache-Control": "no-store, private" } });
}

async function forward(request: NextRequest, context: RouteContext): Promise<Response> {
  const method = request.method.toUpperCase();
  const mutating = !["GET", "HEAD", "OPTIONS"].includes(method);
  const origin = request.headers.get("origin");
  // NextURL menormalkan 127.0.0.1 menjadi localhost; browser tetap mengirim Host aslinya.
  const host = request.headers.get("host") ?? request.nextUrl.host;
  const expectedOrigin = `${request.nextUrl.protocol}//${host}`;
  if (mutating && ((origin !== null && origin !== expectedOrigin) || request.headers.get("sec-fetch-site") === "cross-site")) {
    return failure("Permintaan harus berasal dari aplikasi ini.", 403);
  }

  const configured = process.env.API_BASE_URL || process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_BASE_URL;
  let base: URL;
  try { base = new URL(configured || ""); } catch { return failure("Layanan belum siap. Silakan coba lagi beberapa saat.", 503); }
  if (!["http:", "https:"].includes(base.protocol) || base.username || base.password || base.search || base.hash) {
    return failure("Layanan belum siap. Silakan coba lagi beberapa saat.", 503);
  }

  const { segments } = await context.params;
  if (!Array.isArray(segments) || segments.length === 0 || segments.some((part) => !part || part === "." || part === ".." || part.includes("\\"))) {
    return failure("Permintaan belum dapat diproses.", 400);
  }
  const prefix = base.pathname.replace(/\/+$/, "");
  const endpoint = segments.map((part) => encodeURIComponent(part)).join("/");
  const target = new URL(`${prefix}/${endpoint}${request.nextUrl.search}`, base.origin);
  const headers = new Headers({ Accept: request.headers.get("accept") || "application/json" });
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (token && token.length <= 8192 && !/[\s,]/.test(token)) headers.set("Authorization", `Bearer ${token}`);
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("Content-Type", contentType);

  let body: ArrayBuffer | undefined;
  if (mutating && method !== "OPTIONS") {
    body = await request.arrayBuffer();
  }

  // Import massal memproses banyak baris; beri waktu 5 menit, sisanya tetap 20 detik.
  const endpointPath = segments.join("/");
  const isImport =
    endpointPath === "alumni/import" ||
    endpointPath === "siswa/import" ||
    endpointPath === "nilai-rapor/import" ||
    endpointPath === "asesmen/import";
  let upstream: Response;
  try {
    upstream = await fetch(target, {
      method, headers, body, cache: "no-store", redirect: "manual", signal: AbortSignal.timeout(isImport ? 300_000 : 20_000),
    });
  } catch {
    return failure("Layanan belum dapat dihubungi. Silakan coba lagi beberapa saat.", 503);
  }

  const responseHeaders = new Headers({
    "Cache-Control": "no-store, private",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
  });
  for (const name of ["content-type", "content-disposition", "retry-after"]) {
    const value = upstream.headers.get(name);
    if (value) responseHeaders.set(name, value);
  }
  const response = new NextResponse([204, 304].includes(upstream.status) ? null : upstream.body, { status: upstream.status, headers: responseHeaders });
  return upstream.status === 401 && token ? clearSession(response, request) : response;
}

export const GET = forward;
export const HEAD = forward;
export const POST = forward;
export const PUT = forward;
export const PATCH = forward;
export const DELETE = forward;
