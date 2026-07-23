import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const login = read('src/pages/auth/login.vue');
const form = read('src/components/ResetPasswordForm.vue');
const session = read('src/adapters/miniapp-session.ts');

assert.match(login, /result\.registration === 'registered'/, 'only auto-registered users may see first password setup');
assert.match(login, /firstPasswordOpen/);
assert.match(login, /跳过设置/);
assert.match(login, /clearMiniappSession\(\)[\s\S]*reLaunch\(\{ url: '\/pages\/auth\/login' \}\)/, 'password success must clear the invalidated bearer before re-login');
assert.match(login, /loginSubmitting\.value/);
assert.match(form, /newPassword\.value\.length < 6 \|\| newPassword\.value\.length > 64/);
assert.match(form, /newPassword\.value !== confirmPassword\.value/);
assert.match(form, /:disabled="submitting"/);
assert.match(form, /resetMiniappPassword\(/);
assert.match(session, /resetMiniappPasswordByApi\(/);
assert.doesNotMatch(form, /setStorageSync|saveMiniappSession|mock|fixture|fallback/i);

console.info('miniapp first password setup verification passed');
