import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { NextRequest } = require('next/server');

function route(fetcher) {
  class AuthError extends Error { constructor(status, message) { super(message); this.status = status; } }
  const module = { exports: {} };
  const mocks = {
    '@/lib/server/school-analytics-query': { schoolAnalyticsQuery: request => request.nextUrl.searchParams },
    '@/lib/server/backend-auth': {
      AuthError,
      authResponse: (body, status) => Response.json(body, { status }),
      clearSession: response => response,
      sessionToken: () => 'synthetic-session',
    },
  };
  const code = ts.transpileModule(fs.readFileSync('app/api/b4/reports/alumni-pdf/route.ts', 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  vm.runInNewContext(code, {
    module, exports: module.exports, require: id => mocks[id] ?? require(id),
    fetch: fetcher, process: { env: { API_BASE_URL: 'http://backend.example/api' } },
    URL, Response, AbortSignal, TextDecoder, Uint8Array,
  });
  return module.exports.GET;
}

test('B4 PDF proxy forwards authenticated filters and returns downloadable PDF bytes', async () => {
  let upstream;
  const get = route(async (url, options) => {
    upstream = { url, options };
    return new Response('%PDF-1.4\nsynthetic report', { headers: { 'Content-Type': 'application/pdf' } });
  });
  const response = await get(new NextRequest('http://localhost:3000/api/b4/reports/alumni-pdf?angkatan=2026'));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'application/pdf');
  assert.match(response.headers.get('content-disposition'), /attachment/);
  assert.match(await response.text(), /^%PDF-/);
  assert.equal(upstream.url, 'http://backend.example/api/analitik-beasiswa/sekolah/pdf?angkatan=2026');
  assert.equal(upstream.options.headers.Authorization, 'Bearer synthetic-session');
  assert.equal(upstream.options.signal.aborted, false);
});

test('B4 PDF proxy returns a clear error if backend cannot produce a PDF', async () => {
  const get = route(async () => Response.json({ message: 'internal detail' }, { status: 503 }));
  const response = await get(new NextRequest('http://localhost:3000/api/b4/reports/alumni-pdf'));
  assert.equal(response.status, 503);
  assert.match((await response.json()).message, /Laporan belum bisa dibuat/);
});
