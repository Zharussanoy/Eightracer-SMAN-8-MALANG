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

test('B4 browser client uses only the same-origin HttpOnly session for JSON/PDF',async()=>{
  const calls=[];
  const { b4Fetch } = loader({},{fetch:async (url,init)=>{calls.push({url,init});return Response.json({});}})('lib/b4-fetch.ts');
  await b4Fetch('/api/b4/analytics',{headers:{Accept:'application/json',Authorization:'Bearer previous'}});
  await b4Fetch('/api/b4/reports/alumni-pdf',{headers:{Accept:'application/pdf'}});
  assert.equal(calls[0].init.headers.get('Authorization'),null);
  assert.equal(calls[0].init.credentials,'same-origin');
  assert.equal(calls[1].init.headers.get('Accept'),'application/pdf');
  for(const url of ['https://outside.invalid/api/b4/alumni','//outside.invalid/api/b4/alumni','/api/auth/login','/api/b4-other']) assert.throws(()=>b4Fetch(url));
  assert.equal(calls.length,2);
});

test('shared login uses the same-origin HttpOnly session route and does not expose a bearer token',async()=>{
  let call; class ApiError extends Error { constructor(message,status,errors,data){super(message);this.status=status;this.errors=errors;this.data=data;} }
  const user={id:4,full_name:'Admin Sintetis',email:'admin@example.test',role:'administrator'};
  const load=loader({'./api':{ApiError}},{fetch:async (url,init)=>{call={url,init};return Response.json({user,expires_at:'2026-12-08T12:00:00Z'});}});
  const result=await load('lib/shared-auth.ts').sharedSignIn('admin@example.test','synthetic-password');
  assert.equal(call.url,'/api/auth/login'); assert.equal(call.init.credentials,'same-origin');
  assert.equal(JSON.parse(call.init.body).email,'admin@example.test'); assert.equal(JSON.parse(call.init.body).username,undefined);
  assert.equal(JSON.parse(call.init.body).password,'synthetic-password'); assert.equal('token' in result,false);
  assert.equal(result.user.nama_lengkap,'Admin Sintetis');
});

test('shared login reports validation from the session route without retrying another identifier',async()=>{
  let calls=0;class ApiError extends Error{constructor(message,status,errors,data){super(message);this.status=status;this.errors=errors;this.data=data;}}
  const {sharedSignIn}=loader({'./api':{ApiError}},{fetch:async()=>{calls++;return Response.json({message:'Email tidak ditemukan.'},{status:422});}})('lib/shared-auth.ts');
  await assert.rejects(()=>sharedSignIn('admin@example.test','synthetic-password'),/Email tidak ditemukan/);
  assert.equal(calls,1);
});

test('school NISN login preserves leading zeroes and does not send username or email',async()=>{
  let input;
  const {sharedSignIn}=loader({'./api':{ApiError:class extends Error{}}},{fetch:async(_url,init)=>{input=JSON.parse(init.body);return Response.json({user:{id:4,username:'siswa',nama_lengkap:'Siswa Sintetis',role:'siswa'}});}})('lib/shared-auth.ts');
  await sharedSignIn('0012345678','synthetic-password');
  assert.equal(input.nisn,'0012345678');assert.equal(input.username,undefined);assert.equal(input.email,undefined);
});

test('login sends a username when the identifier is neither email nor NISN',async()=>{
  let calls=0,body;
  const {sharedSignIn}=loader({'./api':{ApiError:class extends Error{constructor(message){super(message);}}}},{fetch:async(_url,init)=>{calls++;body=JSON.parse(init.body);return Response.json({user:{id:4,username:'admin',nama_lengkap:'Admin Sintetis',role:'administrator'}});}})('lib/shared-auth.ts');
  await sharedSignIn('admin','synthetic-password');
  assert.equal(calls,1);
  assert.equal(body.username,'admin');
  assert.equal(body.email,undefined);
  assert.equal(body.nisn,undefined);
});

test('common API uses same-origin backend proxy and does not send browser bearer tokens',async()=>{
  let call;
  const {api}=loader({}, {window:{location:{origin:'http://localhost:3000'}},fetch:async(url,init)=>{call={url,init};return Response.json({ok:true});}})('lib/api.ts');
  await api.get('/beasiswa');
  assert.equal(call.url,'http://localhost:3000/api/backend/beasiswa');
  assert.equal(call.init.credentials,'same-origin');
  assert.equal(call.init.headers.Authorization,undefined);
});

for(const status of [401,403,422,429,503]) test(`shared login reports HTTP ${status} without retrying another account`,async()=>{
  const calls=[];
  const { sharedSignIn }=loader({'./api':{ApiError:class extends Error { constructor(message,status,errors,data){super(message);this.status=status;this.errors=errors;this.data=data;} }},'./auth':{loginIdentifier:()=>({email:'admin@example.test'})}},{fetch:async(url,init)=>{calls.push({url,init});return Response.json({message:'Synthetic failure'},{status});}})('lib/shared-auth.ts');
  await assert.rejects(()=>sharedSignIn('admin@example.test','synthetic-password'),status>=500?/Login belum dapat diproses/:/Synthetic failure/);
  assert.equal(calls.length,1);assert.equal(calls[0].url,'/api/auth/login');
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
