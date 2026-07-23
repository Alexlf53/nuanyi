import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const client = read('src/adapters/miniapp-auth-client.ts');
const session = read('src/adapters/miniapp-session.ts');
const form = read('src/components/ResetPasswordForm.vue');
const resetPage = read('src/pages/auth/reset-password.vue');
const login = read('src/pages/auth/login.vue');

assert.match(client, /\/api\/v1\/miniapp\/auth\/reset-password['"]/, 'anonymous reset must use formal API');
assert.match(client, /\/api\/v1\/miniapp\/auth\/reset-password\/current['"]/, 'current reset must use protected API');
assert.match(client, /reset-password\/current[\s\S]*header/);
assert.match(session, /resetMiniappPasswordCurrentByApi\(/);
assert.match(session, /createMiniappSessionHeader\(\)/);
assert.match(form, /currentSession/);
assert.match(form, /!currentSession \|\| !account/);
assert.match(form, /当前会话未保存手机号/);
assert.match(form, /currentSession[\s\S]*resetMiniappPasswordCurrent/);
assert.match(form, /props\.currentSession[\s\S]*resetMiniappPasswordCurrent/);
assert.match(form, /!props\.currentSession[\s\S]*resetMiniappPassword/);
assert.match(form, /newPassword\.value\.length < 6 \|\| newPassword\.value\.length > 64/);
assert.match(form, /newPassword\.value !== confirmPassword\.value/);
assert.match(form, /:disabled="submitting"/);
assert.match(resetPage, /current-session="scene === 'reset'"/);
assert.match(resetPage, /clearMiniappSession\(\)[\s\S]*reLaunch\(\{ url: '\/pages\/auth\/login' \}\)/);
assert.match(login, /handleForgotPasswordSuccess[\s\S]*clearMiniappSession\(\)[\s\S]*reLaunch/);
assert.doesNotMatch(form, /setStorageSync|saveMiniappSession|mock|fixture|fallback/i);

console.info('miniapp password recovery verification passed');
