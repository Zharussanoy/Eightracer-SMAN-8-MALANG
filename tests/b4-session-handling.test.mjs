import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
import ts from "typescript";

const source = await readFile(new URL("../lib/server/b4-session.ts", import.meta.url), "utf8");
const code = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;

function load(backendAuth) {
  class AuthError extends Error {
    constructor(status, message) { super(message); this.status = status; }
  }
  const compiledModule = { exports: {} };
  vm.runInNewContext(code, {
    module: compiledModule, exports: compiledModule.exports,
    require: id => id === "server-only" ? {} : id === "./backend-auth"
      ? { AuthError, backendAuth, userFromBackend: payload => payload.user }
      : (() => { throw new Error(`Unexpected module: ${id}`); })(),
  });
  return { ...compiledModule.exports, AuthError };
}

test("endpoint menolak, tetapi /me memastikan sesi siswa masih aktif: jangan keluarkan akun", async () => {
  const calls = [];
  const { b4UnauthorizedError, AuthError } = load(async (path, options) => {
    calls.push({ path, options });
    return { user: { id: 10, role: "siswa" } };
  });
  const error = await b4UnauthorizedError("token-uji", "endpoint menolak permintaan");
  assert.ok(error instanceof AuthError);
  assert.equal(error.status, 403);
  assert.equal(error.message, "endpoint menolak permintaan");
  assert.equal(calls.length, 1);
  assert.equal(calls[0].path, "/me");
  assert.equal(calls[0].options.token, "token-uji");
});

test("/me memastikan token berakhir: tandai sesi berakhir", async () => {
  const { b4UnauthorizedError, AuthError } = load(async () => { throw new AuthError(401, "Sesi telah berakhir."); });
  const error = await b4UnauthorizedError("token-uji", "endpoint menolak permintaan");
  assert.equal(error.status, 401);
  assert.match(error.message, /Silakan masuk lagi/);
});

test("/me sedang tidak tersedia: pertahankan sesi dan minta coba lagi", async () => {
  const { b4UnauthorizedError } = load(async () => { throw Object.assign(new Error("offline"), { status: 503 }); });
  const error = await b4UnauthorizedError("token-uji", "endpoint menolak permintaan");
  assert.equal(error.status, 503);
  assert.match(error.message, /kamu tidak perlu keluar/);
});
