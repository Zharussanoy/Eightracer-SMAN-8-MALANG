import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import ts from 'typescript';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url), React = require('react'), { renderToStaticMarkup } = require('react-dom/server');
function resolveSource(base) { return [base + '.ts', base + '.tsx'].find(file => fs.existsSync(file)) ?? base + '.ts'; }
function load(relative, mocks = {}) {
  const testModule = { exports: {} };
  const code = ts.transpileModule(fs.readFileSync(path.resolve(relative), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText;
  vm.runInNewContext(code, { module: testModule, exports: testModule.exports, require: id => mocks[id] ?? (id === '@/lib/b4-scholarship-api' ? { getScholarship: () => { throw Error('Unexpected detail read'); } } : id.startsWith('@/') ? load(resolveSource(id.slice(2)), mocks) : id.startsWith('.') ? load(resolveSource(path.join(path.dirname(relative), id)), mocks) : require(id)), URL, Date, Intl, console, setTimeout });
  return testModule.exports;
}

test('admin recommendation page is a scholarship catalog and detail editor, without student matching tools', () => {
  const View = load('components/b4/AdminProgramRecommendationsApi.tsx', {
    '@/context/UserContext': { useUser: () => ({ currentUser: { schoolStaff: true }, refreshSession: () => {} }) },
    './B4Shell': { __esModule: true, default: ({ children }) => React.createElement('main', null, children) },
    './NumberPagination': { __esModule: true, default: () => null },
    'next/link': { __esModule: true, default: ({ children, ...props }) => React.createElement('a', props, children) },
  }).default;
  const html = renderToStaticMarkup(React.createElement(View));
  assert.match(html, /Pilihan Beasiswa/);
  assert.doesNotMatch(html, /Analisis Kecocokan Siswa|Jalankan Analisis|Cari nama siswa|Alasan Kecocokan|Skor Kriteria/);
  const source = fs.readFileSync('components/b4/AdminProgramRecommendationsApi.tsx', 'utf8');
  assert.match(source, /Penerima dari SMA 8/);
  assert.match(source, /Kriteria Kelayakan/);
  assert.match(source, /Edit Informasi &amp; Kriteria/);
  assert.doesNotMatch(source, /\/analyse|\/explain|\/note|ProgramBatch|ProgramStudent/);
});

test('program detail continues to come from the maintained scholarship database record', async () => {
  let row = { id: 4, name: 'Program Sintetis', input: { kriteria: [] } };
  const api = load('components/b4/AdminProgramRecommendationsApi.tsx', {
    '@/context/UserContext': { useUser: () => ({}) }, './B4Shell': { __esModule: true, default: () => null },
    './NumberPagination': { __esModule: true, default: () => null }, 'next/link': { __esModule: true, default: () => null },
    '@/lib/b4-scholarship-api': { getScholarship: async id => { assert.equal(id, 4); return row; } },
  });
  assert.equal(await api.getScholarshipDetail(4), row);
  row = { id: 5, input: { kriteria: [] } }; await assert.rejects(() => api.getScholarshipDetail(4));
  row = { id: 4, input: null }; await assert.rejects(() => api.getScholarshipDetail(4));
});
