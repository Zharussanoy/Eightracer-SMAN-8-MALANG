import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const React = require('react');

function elements(tree) {
  if (Array.isArray(tree)) return tree.flatMap(elements);
  return React.isValidElement(tree) ? [tree, ...elements(tree.props.children)] : [];
}

function formHarness(login, { username = 'admin@example.test', password = 'synthetic-password', phase = 'idle', redirect = null } = {}) {
  const updates = [], transitions = [];
  const initialStates = [username, password, false, false, '', 0];
  let stateIndex = 0;
  const mocks = {
    react: { ...React, useState: () => [initialStates[stateIndex++], value => updates.push(value)], useRef: initial => ({ current: initial }) },
    'next/navigation': { useSearchParams: () => new URLSearchParams(redirect ? { redirect } : {}) },
    'next/link': { __esModule: true, default: 'a' },
    'framer-motion': { motion: { img: 'img', div: 'div' }, useReducedMotion: () => false },
    '@/context/UserContext': { useUser: () => ({ login }), getHomeRoute: () => '/admin' },
    '@/context/LoginTransitionContext': { useLoginTransition: () => ({ transition: { phase }, startLoginTransition: value => transitions.push(value) }) },
    '@/lib/authRedirect': { consumeIntendedRedirect: () => null, getSafeRedirectPath: value => value, isRouteAllowedForUser: () => true },
  };
  const compiledModule = { exports: {} };
  vm.runInNewContext(ts.transpileModule(fs.readFileSync('app/login/page.tsx', 'utf8'), {
    fileName: 'app/login/page.tsx',
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText, { module: compiledModule, exports: compiledModule.exports, require: id => mocks[id] ?? require(id), Error });
  const suspense = compiledModule.exports.default();
  const nodes = elements(suspense.props.children.type());
  return { updates, transitions, nodes, form: nodes.find(node => node.type === 'form'), submit: nodes.find(node => node.type === 'button' && node.props.type === 'submit') };
}

const event = () => ({ preventDefault() {} });

test('login has a submit form and required username and password fields', () => {
  const h = formHarness(async () => ({}));
  assert.equal(typeof h.form.props.onSubmit, 'function');
  assert.equal(h.submit.props.disabled, false);
  const inputs = h.nodes.filter(node => node.type === 'input');
  assert.equal(inputs.length, 2);
  assert.ok(inputs.every(input => input.props.required));
  assert.equal(inputs[0].props.value, 'admin@example.test');
  assert.equal(inputs[1].props.value, 'synthetic-password');
});

test('successful login starts transition to the requested route', async () => {
  const calls = [], user = { role: 'admin' };
  const h = formHarness(async (...args) => { calls.push(args); return user; }, { redirect: '/admin/ringkasan-pola' });
  await h.form.props.onSubmit(event());
  assert.deepEqual(calls, [['admin@example.test', 'synthetic-password']]);
  assert.equal(h.transitions.length, 1);
  assert.equal(h.transitions[0].targetRoute, '/admin/ringkasan-pola');
  assert.equal(h.transitions[0].user, user);
});

test('empty credentials show feedback without calling login', async () => {
  const h = formHarness(() => assert.fail('Invalid form reached login'), { username: ' ', password: '' });
  await h.form.props.onSubmit(event());
  assert.ok(h.updates.some(value => typeof value === 'string' && value.includes('Silakan isi')));
  assert.equal(h.transitions.length, 0);
});

test('active login transition blocks another submit', async () => {
  const h = formHarness(() => assert.fail('Transition reached login'), { phase: 'revealing' });
  assert.equal(h.submit.props.disabled, true);
  await h.form.props.onSubmit(event());
  assert.equal(h.transitions.length, 0);
});

test('repeated submits while login is pending send one request', async () => {
  let finish, calls = 0;
  const pending = new Promise(resolve => { finish = resolve; });
  const h = formHarness(async () => { calls++; await pending; return { role: 'admin' }; });
  const first = h.form.props.onSubmit(event());
  await h.form.props.onSubmit(event());
  assert.equal(calls, 1);
  finish();
  await first;
  assert.equal(h.transitions.length, 1);
});

test('login failure shows the returned message and releases loading state', async () => {
  const h = formHarness(async () => { throw new Error('Username atau kata sandi salah.'); });
  await h.form.props.onSubmit(event());
  assert.ok(h.updates.includes('Username atau kata sandi salah.'));
  assert.equal(h.updates.at(-1), false);
  assert.equal(h.transitions.length, 0);
});
