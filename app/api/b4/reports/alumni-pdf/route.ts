import { NextRequest } from "next/server";
import { schoolAnalyticsQuery } from "@/lib/server/school-analytics-query";
import { AuthError, authResponse, clearSession, sessionToken } from "@/lib/server/backend-auth";

export async function GET(request: NextRequest) {
  try {
    const token = sessionToken(request);
    if (!token) throw new AuthError(401, "Silakan masuk dengan akun sekolah.");
    const filters = schoolAnalyticsQuery(request);
    let base: URL;
    try { base = new URL(process.env.API_BASE_URL || process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_BASE_URL || ""); }
    catch { throw new AuthError(503, "Laporan belum bisa dibuat saat ini. Coba lagi beberapa saat."); }
    if (!["http:", "https:"].includes(base.protocol) || base.username || base.password || base.search || base.hash) throw new AuthError(503, "Laporan belum bisa dibuat saat ini. Coba lagi beberapa saat.");
    let upstream: Response;
    try { upstream = await fetch(`${base.href.replace(/\/+$/, "")}/analitik-beasiswa/sekolah/pdf?${filters}`, { headers: { Accept: "application/pdf", Authorization: `Bearer ${token}` }, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(120_000) }); }
    catch { throw new AuthError(503, "Layanan ekspor sedang tidak tersedia. Coba lagi beberapa saat."); }
    if (!upstream.ok) throw new AuthError(upstream.status >= 500 ? 503 : upstream.status,
      upstream.status === 401 ? "Sesi login sudah berakhir. Masuk kembali lalu coba ekspor lagi." : upstream.status === 403 ? "Akun ini belum memiliki akses untuk mengunduh laporan." : upstream.status === 422 ? "Filter laporan belum valid. Periksa kembali pilihan filter." : upstream.status === 429 ? "Ekspor terlalu sering. Tunggu sebentar lalu coba lagi." : "Laporan belum bisa dibuat saat ini. Coba lagi beberapa saat.");
    let bytes = new Uint8Array(await upstream.arrayBuffer());
    // Validate the actual payload. Some local/proxy servers mislabel a valid PDF's
    // Content-Type, so the upstream header alone must not block a valid report.
    if (bytes.length > 10 * 1024 * 1024) {
      console.error("[B4 PDF export] Report exceeded download limit", { status: upstream.status, bytes: bytes.length });
      throw new AuthError(502, "Laporan terlalu besar untuk diunduh. Persempit filter lalu coba lagi.");
    }
    // The local Laravel server can prepend a single line break to an otherwise
    // valid PDF. Remove only leading PDF whitespace, and only when the PDF
    // signature follows immediately after it.
    const isPdfAt = (offset: number) => bytes[offset] === 0x25 && bytes[offset + 1] === 0x50
      && bytes[offset + 2] === 0x44 && bytes[offset + 3] === 0x46 && bytes[offset + 4] === 0x2d;
    let headerOffset = 0;
    while (headerOffset < Math.min(bytes.length, 1024)
      && [0x09, 0x0a, 0x0c, 0x0d, 0x20].includes(bytes[headerOffset])) headerOffset++;
    if (headerOffset > 0 && isPdfAt(headerOffset)) bytes = bytes.slice(headerOffset);
    if (new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-") {
      console.error("[B4 PDF export] Backend returned a non-PDF response", {
        status: upstream.status,
        contentType: upstream.headers.get("content-type") ?? "unknown",
        bytes: bytes.length,
        prefixHex: Array.from(bytes.slice(0, 16), byte => byte.toString(16).padStart(2, "0")).join(" "),
      });
      throw new AuthError(502, "Laporan belum berhasil dibuat. Coba lagi beberapa saat. Jika masih gagal, hubungi pengelola sistem.");
    }
    return new Response(bytes, { headers: { "Content-Type": "application/pdf", "Content-Disposition": 'attachment; filename="eightracer-analitik-beasiswa.pdf"', "Cache-Control": "no-store, private", Pragma: "no-cache", Vary: "Cookie", "X-Content-Type-Options": "nosniff" } });
  } catch (error) {
    const status = error instanceof AuthError ? error.status : 503;
    const response = authResponse({ message: error instanceof AuthError ? error.message : "Laporan belum berhasil dibuat. Coba lagi beberapa saat.", ...(status === 401 ? { session_expired: true } : {}) }, status);
    return status === 401 ? clearSession(response, request) : response;
  }
}
