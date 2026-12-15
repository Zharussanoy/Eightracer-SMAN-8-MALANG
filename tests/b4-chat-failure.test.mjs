import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const compiled = ts.transpileModule(await readFile(new URL("../lib/b4-recommendation-copy.ts", import.meta.url), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const api = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);

test("chat failures give students a clear next step for session, account, data, and service errors", () => {
  assert.match(api.scholarshipChatFailure(401), /Masuk lagi/);
  assert.match(api.scholarshipChatFailure(404), /Admin Sekolah atau Guru BK/);
  assert.match(api.scholarshipChatFailure(422), /riwayat kelas/);
  assert.match(api.scholarshipChatFailure(422, "Rekomendasi beasiswa hanya tersedia untuk siswa aktif SMA 8."), /siswa aktif SMA 8/);
  assert.match(api.scholarshipChatFailure(503), /tidak dapat dihubungi/);
  assert.match(api.scholarshipChatFailure(0), /Periksa koneksi/);
});

test("rate limit keeps an actionable retry instruction", () => {
  assert.match(api.scholarshipChatFailure(429), /Tunggu sebentar/);
});
