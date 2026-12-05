import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url), React = require('react');

function elements(tree) {
  if (Array.isArray(tree)) return tree.flatMap(elements);
  return React.isValidElement(tree) ? [tree, ...elements(tree.props.children)] : [];
}
function catalogHarness(save) {
  const events = [], updates = [], refs = [];
  let stateIndex = 0;
  const modules = {
    react: { ...React, useEffect: () => {}, useState: initial => [stateIndex++ === 5 ? { id:7, name:'Program Sintetis', active:true } : initial, value => updates.push(value)], useRef: value => { const index = refs.length; const ref = { current: value === null ? { showModal: () => events.push(`open:${index}`), close: () => events.push(`close:${index}`) } : value }; refs.push(ref); return ref; } },
    'next/navigation': { useRouter: () => ({ replace: () => assert.fail('Unexpected redirect') }) },
    'next/link': { __esModule:true, default:() => null },
    '@/context/UserContext': { useUser: () => ({ currentUser:{ schoolStaff:true }, refreshSession:() => {} }) },
    '@/lib/eightracer-api': { ApiError:class extends Error {} },
    '@/lib/b4-scholarship-api': { archiveScholarship:save, activateScholarship:() => assert.fail('Wrong action') },
    '@/lib/b4-scholarships': {}, '@/lib/b4-catalog-order': {},
    '@/lib/display-copy': { displayTitle:value => value },
    './B4Shell': { __esModule:true, default:() => null },
    './FigmaIcon': { __esModule:true, default:() => null },
    './CatalogCsvImport': { __esModule:true, default:() => null },
    './NumberPagination': { __esModule:true, default:() => null },
  };
  const compiled = { exports:{} };
  vm.runInNewContext(ts.transpileModule(fs.readFileSync('components/b4/ScholarshipCatalogApi.tsx','utf8'), {
    compilerOptions:{ module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2022, jsx:ts.JsxEmit.ReactJSX, esModuleInterop:true },
  }).outputText, { module:compiled, exports:compiled.exports, require:id => modules[id] ?? require(id), Error });
  const tree = elements(compiled.exports.default());
  const confirm = tree.find(element => element.type === 'button' && element.props['aria-busy'] === false);
  return { events, updates, confirm:confirm.props.onClick };
}

test('successful catalog action closes confirmation and opens labelled success popup once', async () => {
  let calls = 0, finish;
  const pending = new Promise(resolve => { finish = resolve; });
  const h = catalogHarness(async id => { assert.equal(id,7); calls++; await pending; });
  const first = h.confirm();
  h.confirm();
  finish();
  await first;
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(calls,1);
  assert.deepEqual(h.events,['close:1','open:2']);
  assert.ok(h.updates.some(value => typeof value === 'string' && value.includes('berhasil diarsipkan')));
});

test('failed action keeps confirmation open and never shows success popup', async () => {
  const h = catalogHarness(async () => { throw new Error('Layanan belum tersedia.'); });
  h.confirm();
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(h.events,[]);
  assert.ok(h.updates.includes('Layanan belum tersedia.'));
});
