// Synthetic sessions only. No school backend, credentials, database or provider calls.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import ts from 'typescript';
import { createRequire } from 'node:module';
import { setImmediate as tick } from 'node:timers/promises';
const require = createRequire(import.meta.url);
const { NextRequest } = require('next/server');

function loader(mocks={}, globals={}) {
  const cache = new Map();
  function load(file) {
    if (cache.has(file)) return cache.get(file).exports;
    const testModule= { exports:{} }; cache.set(file,testModule);
    const localRequire = id => {
      if (id === 'server-only') return {};
      if (id in mocks) return mocks[id];
      const base = id.startsWith('@/') ? id.slice(2) : id.startsWith('.') ? path.join(path.dirname(file),id) : null;
      return base ? load(base+'.ts') : require(id);
    };
    vm.runInNewContext(ts.transpileModule(fs.readFileSync(file,'utf8'),{fileName:file,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,
      {module:testModule,exports:testModule.exports,require:localRequire,Error,Headers,Response,FormData,URL,AbortController,AbortSignal,setTimeout,clearTimeout,process:{env:{}},...globals});
    return testModule.exports;
  }
  return load;
}

test('main Bearer takes precedence; malformed Bearer never falls back to a previous B4 account',()=>{
  const auth = loader()('lib/server/backend-auth.ts');
  const req = header => new NextRequest('http://localhost/api/b4/alumni',{headers:{Cookie:'eightracer_session=previous-account',...(header===null?{}:{Authorization:header})}});
  assert.equal(auth.sessionToken(req('Bearer current-account')),'current-account');
  assert.equal(auth.sessionToken(req('Basic invalid')),undefined);
  assert.equal(auth.sessionToken(req('Bearer invalid,second')),undefined);
  assert.equal(auth.sessionToken(req(null)),'previous-account');
});

test('main wrapped account and school account preserve explicit BE grants; missing grants are not invented',()=>{
  const { userFromBackend } = loader()('lib/server/backend-auth.ts');
  const user = userFromBackend({user:{id:9,nama_lengkap:'Akun Sintetis',username:'bk',role:'guru',profil:{email:null},email_verified:true,school_staff:true}});
  assert.equal(user.school_staff,true); assert.equal(user.full_name,'Akun Sintetis');
  const unknown = userFromBackend({user:{id:9,nama_lengkap:'Akun Sintetis',role:'guru'}});
  assert.equal(unknown.email_verified,false); assert.equal(unknown.school_staff,undefined);
  assert.throws(()=>userFromBackend({user:{id:9,role:'administrator'}}));
});

test('B4 browser client forwards the active shared token for JSON/PDF and blocks external destinations',async()=>{
  const calls=[];
  const { b4Fetch } = loader({'./shared-token':{getToken:()=> 'active-synthetic'}},{fetch:async (url,init)=>{calls.push({url,init});return Response.json({});}})('lib/b4-fetch.ts');
  await b4Fetch('/api/b4/analytics',{headers:{Accept:'application/json',Authorization:'Bearer previous'}});
  await b4Fetch('/api/b4/reports/alumni-pdf',{headers:{Accept:'application/pdf'}});
  assert.equal(calls[0].init.headers.get('Authorization'),'Bearer active-synthetic');
  assert.equal(calls[1].init.headers.get('Accept'),'application/pdf');
  for(const url of ['https://outside.invalid/api/b4/alumni','//outside.invalid/api/b4/alumni','/api/auth/login','/api/b4-other']) assert.throws(()=>b4Fetch(url));
  assert.equal(calls.length,2);
});

test('shared login retains username contract and switches only on explicit missing email/NISN validation',async()=>{
  const calls=[]; class ApiError extends Error { constructor(status,errors){super('Synthetic');this.status=status;this.errors=errors;} }
  const user={id:4,full_name:'Admin Sintetis',email:'admin@example.test',role:'administrator'};
  const load=loader({'./api':{ApiError,api:{post:async (_path,body)=>{calls.push(body);if('username' in body)throw new ApiError(422,{email:['required']});return {user,token:'synthetic'};}}}});
  const result=await load('lib/shared-auth.ts').sharedSignIn('admin@example.test','synthetic-password');
  assert.equal(calls.length,2); assert.equal(calls[1].email,'admin@example.test'); assert.equal(calls[1].username,undefined);
  assert.equal(result.user.nama_lengkap,'Admin Sintetis');
});

for(const status of [401,403,429,503]) test(`shared login does not retry HTTP ${status} using another account`,async()=>{
  let calls=0;class ApiError extends Error { constructor(){super('Synthetic');this.status=status;this.errors={email:['unavailable']};} }
  const { sharedSignIn }=loader({'./api':{ApiError,api:{post:async()=>{calls++;throw new ApiError();}}}})('lib/shared-auth.ts');
  await assert.rejects(()=>sharedSignIn('admin@example.test','synthetic-password')); assert.equal(calls,1);
});

test('late B4 session check cannot restore access after leaving or logging out',async()=>{
  const updates=[];let effect,finish;
  const pending=new Promise(resolve=>{finish=resolve;});
  const react={useState:()=>[undefined,value=>updates.push(value)],useRef:()=>({current:0}),useCallback:fn=>fn,useEffect:fn=>{effect=fn;}};
  const { useB4Session }=loader({react,'./api':{getToken:()=> 'synthetic'},'./b4-fetch':{b4Fetch:()=>pending}})('lib/useB4Session.ts');
  useB4Session(true,4,()=>assert.fail('Stale account changed main login'));
  const cleanup=effect();cleanup();
  finish(Response.json({user:{id:4,full_name:'Akun Sintetis',email:null,role:'administrator',email_verified:true}}));
  await tick();assert.equal(updates.length,0);
});

test('shared API never auto-authenticates a default account on 403',async()=>{
  const calls=[];
  const { api }=loader({}, {fetch:async (url,init)=>{calls.push({url,init});return Response.json({message:'Forbidden'},{status:403});}})('lib/api.ts');
  await assert.rejects(()=>api.get('/admin/example'));
  assert.equal(calls.length,1);assert.equal(calls[0].init.method,'GET');assert.ok(!calls[0].url.includes('/login'));
});
