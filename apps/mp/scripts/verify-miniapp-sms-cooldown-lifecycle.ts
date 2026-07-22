import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');

const component = readSource('src/components/SmsCodeInput.vue');
const loginPage = readSource('src/pages/auth/login.vue');
const resetForm = readSource('src/components/ResetPasswordForm.vue');

assert.match(component, /sendAction: \(\) => Promise<boolean>/, 'sms input must accept an async success-aware send action');
assert.match(component, /async function sendCode\(\)/, 'sms input must send asynchronously');
assert.match(component, /if \(await props\.sendAction\(\)\) \{\s*startCountdown\(\);\s*\}/, 'countdown must start only after the send action succeeds');
assert.doesNotMatch(component, /emit\('send'\);\s*seconds\.value = 60;/, 'sms input must not enter cooldown before send succeeds');
assert.match(component, /onUnmounted\(\(\) => \{\s*clearCountdownTimer\(\);\s*\}\);/, 'sms input must clear its timer on unmount');
assert.match(component, /:disabled="seconds > 0 \|\| sending"/, 'sms input must disable repeated taps while sending or cooling down');
assert.match(loginPage, /:send-action="sendCode"/, 'login page must provide its async send action to the sms input');
assert.match(resetForm, /:send-action="sendCode"/, 'reset password form must provide its async send action to the sms input');
assert.match(loginPage, /if \(!mobile\.value\.trim\(\)\)[\s\S]*return false;/, 'login must reject an empty mobile before cooldown');
assert.match(resetForm, /if \(!account\.value\.trim\(\)\)[\s\S]*return false;/, 'reset password must reject an empty account before cooldown');

console.info('miniapp sms cooldown lifecycle verification passed');
