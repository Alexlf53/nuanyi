import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const login = read('src/pages/auth/login.vue');
const form = read('src/components/ResetPasswordForm.vue');
const session = read('src/adapters/miniapp-session.ts');

assert.match(login, /result\.mustChangePassword/, 'first password prompt must follow the API session flag');
assert.match(login, /firstPasswordOpen/);
assert.match(login, /稍后再说/);
assert.match(login, /clearMiniappSession\(\)[\s\S]*reLaunch\(\{ url: '\/pages\/auth\/login' \}\)/, 'password success must clear the invalidated bearer before re-login');
assert.match(login, /loginSubmitting\.value/);
assert.match(form, /newPassword\.value\.length < 6 \|\| newPassword\.value\.length > 64/);
assert.match(form, /newPassword\.value !== confirmPassword\.value/);
assert.match(form, /:disabled="submitting"/);
assert.match(form, /currentSession[\s\S]*changeMiniappPasswordCurrent/, 'current password change must not require an SMS code');
assert.match(form, /v-if="!currentSession" class="reset-password-form__field">[\s\S]*短信验证码[\s\S]*SmsCodeInput/, 'current password change must not require an SMS code');
assert.match(form, /resetMiniappPassword\(/);
assert.match(session, /changeMiniappPasswordCurrentByApi\(/);
assert.match(session, /resetMiniappPasswordByApi\(/);
assert.doesNotMatch(form, /setStorageSync|saveMiniappSession|mock|fixture|fallback/i);

console.info('miniapp first password setup verification passed');
