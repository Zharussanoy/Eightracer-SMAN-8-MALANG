import { NextRequest } from "next/server";
import { alumniBackend } from "@/lib/server/alumni-backend";
import { AuthError, authFailure, authResponse, checkMutation, sessionToken } from "@/lib/server/backend-auth";

async function readBody(request: NextRequest, limit: number) {
  if (Number(request.headers.get("content-length")) > limit) {
    throw new AuthError(413, "Ukuran data impor alumni terlalu besar.");
  }
  const reader = request.body?.getReader();
  if (!reader) return new Uint8Array();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > limit) {
      await reader.cancel();
      throw new AuthError(413, "Ukuran data impor alumni terlalu besar.");
    }
    chunks.push(value);
  }
  const combined = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return combined;
}

export async function POST(request: NextRequest) {
  try {
    if (!sessionToken(request)) {
      throw new AuthError(401, "Silakan masuk dengan akun sekolah.");
    }

    const contentType = request.headers.get("content-type") ?? "";
    if (contentType.startsWith("multipart/form-data;")) {
      const origin = request.headers.get("origin");
      const expected = `${request.nextUrl.protocol}//${request.headers.get("host") ?? request.nextUrl.host}`;
      if ((origin !== null && origin !== expected) || request.headers.get("sec-fetch-site") === "cross-site") {
        throw new AuthError(403, "Permintaan harus berasal dari aplikasi ini.");
      }
      const form = await new Response(await readBody(request, 6 * 1024 * 1024), { headers: { "Content-Type": contentType } }).formData();
      const file = form.get("file");
      if (!(file instanceof File) || file.size === 0 || file.size > 5 * 1024 * 1024 || !/\.xlsx$/i.test(file.name)) {
        throw new AuthError(422, "Pilih file Excel (.xlsx) berukuran maksimal 5 MB.");
      }
      const upstream = new FormData();
      upstream.set("file", file);
      const result = await alumniBackend(request, "/bulk-workbook", { method: "POST", body: upstream, resource: "alumni" });
      if (result.response) return result.response;
      return authResponse(result.payload, 200);
    }

    checkMutation(request);
    const rawText = new TextDecoder().decode(await readBody(request, 2 * 1024 * 1024));
    let payload: unknown;
    try {
      payload = JSON.parse(rawText);
    } catch {
      throw new AuthError(400, "JSON impor tidak valid.");
    }
    if (!payload || typeof payload !== "object" || Array.isArray(payload) || !Array.isArray((payload as { rows?: unknown }).rows)) {
      throw new AuthError(422, "Kirim daftar alumni yang valid.");
    }
    const { rows, publish_to_student, preview } = payload as { rows: unknown[]; publish_to_student?: unknown; preview?: unknown };
    if (rows.length === 0 || rows.length > 500) {
      throw new AuthError(422, "Jumlah baris impor harus antara 1 dan 500.");
    }
    const body = JSON.stringify({
      publish_to_student: publish_to_student !== false,
      rows,
    });
    const result = await alumniBackend(request, preview === true ? "/bulk-import/preview" : "/bulk-import", {
      method: "POST",
      body: preview === true ? JSON.stringify({ rows }) : body,
      resource: "alumni",
    });
    if (result.response) return result.response;
    return authResponse(result.payload, preview === true ? 200 : 201);
  } catch (error) {
    return authFailure(error);
  }
}
