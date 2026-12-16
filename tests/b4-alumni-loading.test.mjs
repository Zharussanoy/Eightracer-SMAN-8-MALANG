import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import { createRequire } from 'node:module';
import { setImmediate as tick } from 'node:timers/promises';

const require = createRequire(import.meta.url), React = require('react');
function harness() {
  const effects = [], updates = [], timers = new Map();
  let nextTimer = 0, resolveRequest, rejectRequest, signal;
  const pending = new Promise((resolve, reject) => { resolveRequest = resolve; rejectRequest = reject; });
  const modules = {
    react: { ...React, useRef: value => ({ current:value }), useEffect: fn => effects.push(fn), useState: initial => [initial, value => updates.push(value)] },
    'next/navigation': { useRouter: () => ({ replace: () => assert.fail('Late response redirected') }) },
    '@/context/UserContext': { useUser: () => ({ authStatus: 'authenticated', currentUser: { schoolStaff: true }, refreshSession: () => assert.fail('Late response refreshed session') }) },
    '@/lib/b4-alumni-api': { getAlumniPage: (...args) => { signal = args.at(-1); return pending; } },
    '@/lib/eightracer-api': { ApiError: class extends Error {} },
    '@/lib/b4-progress': { educationStatus: v => v },
    '@/lib/display-copy': { displayTitle: v => v },
    'next/link': { __esModule: true, default: () => null },
    '@/components/b4/B4Shell': { __esModule: true, default: () => null },
    '@/components/b4/NumberPagination': { __esModule: true, default: () => null },
    '@/components/admin/b-4/AlumniBulkImport': { __esModule: true, default: () => null },
  };
  const compiled = { exports: {} };
  vm.runInNewContext(ts.transpileModule(fs.readFileSync('components/admin/b-4/AlumniCollegePage.tsx', 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText, {
    module: compiled, exports: compiled.exports, require: id => modules[id] ?? require(id), AbortController,
    setTimeout: (fn, ms) => { const id = ++nextTimer; timers.set(id, { fn, ms }); return id; },
    clearTimeout: id => timers.delete(id),
  });
  compiled.exports.default();
  const cleanup = effects[1]();
  function fire(ms) { const [id, timer] = [...timers].find(([, timer]) => timer.ms === ms); timers.delete(id); timer.fn(); }
  fire(300);
  return { cleanup, updates, timers, fire, resolve: resolveRequest, reject: rejectRequest, get signal() { return signal; } };
}

test('hung alumni read ends loading, aborts request and ignores late success', async () => {
  const h = harness();
  h.fire(30_000);
  assert.equal(h.signal.aborted, true);
  assert.match(h.updates[0].error, /terlalu lama/);
  h.resolve({ data: [], total: 0, filters: {} });
  await tick();
  assert.equal(h.updates.length, 1);
});

test('successful alumni response cancels loading deadline', async () => {
  const h = harness();
  h.resolve({ data: [], total: 0, filters: {} });
  await tick();
  assert.equal(h.timers.size, 0);
  assert.equal(h.updates.length, 2);
  assert.equal(h.updates[0].page.total, 0);
});

test('leaving alumni list cancels deadline and ignores late failure', async () => {
  const h = harness();
  h.cleanup();
  h.reject(Object.assign(new Error('Expired'), { status: 401 }));
  await tick();
  assert.equal(h.signal.aborted, true);
  assert.equal(h.timers.size, 0);
  assert.equal(h.updates.length, 0);
});
