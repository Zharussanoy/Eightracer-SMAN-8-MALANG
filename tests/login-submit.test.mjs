import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url), React = require('react');

function elements(tree) {
  if (Array.isArray(tree)) return tree.flatMap(elements);
  return React.isValidElement(tree) ? [tree,...elements(tree.props.children)] : [];
}
function formHarness(login, {ready=true, values={username:'admin@example.test',password:'synthetic-password'}}={}) {
  const updates=[], redirects=[];
  class ApiError extends Error { constructor(status,message){super(message);this.status=status;} }
  const mocks={
    react:{...React,useState:initial=>[initial,value=>updates.push(value)],useRef:initial=>({current:initial}),useSyncExternalStore:()=>ready},
    'next/navigation':{useRouter:()=>({push:path=>redirects.push(path)})},
    'next/link':{__esModule:true,default:()=>null},
    '@/context/UserContext':{useUser:()=>({login:(...args)=>login(ApiError,...args)})},
    '@/lib/api':{ApiError},'framer-motion':{motion:{img:'img'}},
  };
  const compiledModule={exports:{}};
  vm.runInNewContext(ts.transpileModule(fs.readFileSync('app/login/page.tsx','utf8'),{fileName:'app/login/page.tsx',compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,
    {module:compiledModule,exports:compiledModule.exports,require:id=>mocks[id]??require(id),Error,FormData:class{get(key){return values[key]??null;}}});
  const nodes=elements(compiledModule.exports.default());
  return {updates,redirects,nodes,form:nodes.find(node=>node.type==='form'),submit:nodes.find(node=>node.type==='button'&&node.props.type==='submit')};
}
const event=()=>({preventDefault(){},currentTarget:{}});

test('main login exposes a real submit form; only hydration/pending state disables its submit',()=>{
  const h=formHarness(()=>{});
  assert.equal(typeof h.form.props.onSubmit,'function');
  assert.equal(h.submit.props.disabled,false);
  assert.ok(h.nodes.some(n=>n.type==='input'&&n.props.name==='username'&&n.props.autoComplete==='username'));
  assert.ok(h.nodes.some(n=>n.type==='input'&&n.props.name==='password'&&n.props.autoComplete==='current-password'));
  const initial=formHarness(()=>{},{ready:false});
  assert.equal(initial.submit.props.disabled,true);
  assert.ok(initial.nodes.some(n=>n.props.role==='status'));
});

test('submission reads autofilled DOM form values even when React field state is still empty',async()=>{
  const calls=[];
  const h=formHarness(async (_error,...args)=>{calls.push(args);});
  await h.form.props.onSubmit(event());
  assert.deepEqual(calls,[['admin@example.test','synthetic-password']]);
  assert.deepEqual(h.redirects,['/']);
});

test('empty or browser-invalid form gives feedback without calling login',async()=>{
  const h=formHarness(()=>assert.fail('Invalid form reached API'),{values:{username:' ',password:''}});
  h.form.props.onInvalid();
  await h.form.props.onSubmit(event());
  assert.ok(h.updates.some(value=>typeof value==='string'&&value.includes('Silakan isi')));
  assert.deepEqual(h.redirects,[]);
});

test('duplicate submits during an in-flight login issue a single login call',async()=>{
  let finish,calls=0;
  const pending=new Promise(resolve=>{finish=resolve;});
  const h=formHarness(async()=>{calls++;await pending;});
  const first=h.form.props.onSubmit(event());
  await h.form.props.onSubmit(event());
  assert.equal(calls,1);
  finish();await first;
});

test('server failure displays safe status feedback and releases submit without navigating',async()=>{
  const h=formHarness(async ApiError=>{throw new ApiError(500,'PRIVATE SERVER DETAILS');});
  await h.form.props.onSubmit(event());
  assert.ok(h.updates.some(value=>typeof value==='string'&&value.includes('HTTP 500')));
  assert.ok(!h.updates.includes('PRIVATE SERVER DETAILS'));
  assert.equal(h.updates.at(-1),false);
  assert.deepEqual(h.redirects,[]);
});
