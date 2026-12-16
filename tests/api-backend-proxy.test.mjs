import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import ts from 'typescript';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const {NextRequest}=require('next/server');

function load(fetcher) {
  const file='app/api/backend/[...segments]/route.ts';
  const cache=new Map();
  function loadTs(source) {
    if(cache.has(source)) return cache.get(source).exports;
    const testModule={exports:{}};cache.set(source,testModule);
    const localRequire=id=>{
      if(id==='server-only') return {};
      if(id==='next/server') return require(id);
      if(id.startsWith('@/')) return loadTs(path.join(id.slice(2))+'.ts');
      if(id.startsWith('.')) return loadTs(path.join(path.dirname(source),id)+'.ts');
      return require(id);
    };
    const compiled=ts.transpileModule(fs.readFileSync(source,'utf8'),{fileName:source,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
    vm.runInNewContext(compiled,{module:testModule,exports:testModule.exports,require:localRequire,fetch:fetcher,process:{env:{API_BASE_URL:'http://backend.example/api'}},URL,Headers,Response,AbortSignal,console});
    return testModule.exports;
  }
  return loadTs(file);
}

test('proxy forwards same-origin request through Laravel API with HttpOnly session token',async()=>{
  let upstream;
  const route=load(async(url,init)=>{upstream={url:String(url),init};return Response.json({data:[]});});
  const request=new NextRequest('http://localhost:3000/api/backend/alumni?page=2&search=Rani',{headers:{Cookie:'eightracer_session=synthetic-cookie-token',Accept:'application/json'}});
  const response=await route.GET(request,{params:Promise.resolve({segments:['alumni']})});
  assert.equal(response.status,200);
  assert.equal(upstream.url,'http://backend.example/api/alumni?page=2&search=Rani');
  assert.equal(upstream.init.headers.get('Authorization'),'Bearer synthetic-cookie-token');
  assert.equal(upstream.init.headers.get('Cookie'),null);
  assert.equal(upstream.init.cache,'no-store');
});

test('proxy rejects cross-origin mutations before contacting Laravel',async()=>{
  let calls=0;
  const route=load(async()=>{calls++;return Response.json({});});
  const request=new NextRequest('http://localhost:3000/api/backend/siswa',{method:'POST',headers:{Origin:'https://outside.example','Content-Type':'application/json'},body:'{}'});
  const response=await route.POST(request,{params:Promise.resolve({segments:['siswa']})});
  assert.equal(response.status,403);
  assert.equal(calls,0);
});

test('proxy returns a bounded service error when Laravel cannot respond',async()=>{
  const route=load(async()=>{throw new TypeError('private connection detail');});
  const request=new NextRequest('http://localhost:3000/api/backend/faq');
  const response=await route.GET(request,{params:Promise.resolve({segments:['faq']})});
  assert.equal(response.status,503);
  const payload=await response.json();
  assert.match(payload.message,/Layanan belum dapat dihubungi/i);
  assert.doesNotMatch(JSON.stringify(payload),/private connection detail/);
});
