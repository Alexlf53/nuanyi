import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(join(root, path), 'utf8');
const client = read('src/features/enterprise-session/enterprise-auth-client.ts');
const login = read('src/app/login/page.tsx');
const shell = read('src/features/enterprise-shell/enterprise-shell.tsx');

assert.match(client, /\/api\/v1\/enterprise\/auth\/change-password\/current/);
assert.match(client, /changeEnterpriseCurrentPassword/);
assert.match(login, /session\.mustChangePassword/);
assert.match(login, /EnterpriseCurrentPasswordModal/);
assert.match(shell, /label: '修改密码'/);
assert.match(shell, /EnterpriseCurrentPasswordModal/);
const modal = read('src/features/enterprise-session/enterprise-current-password-modal.tsx');
assert.match(modal, /name="newPassword"/);
assert.match(modal, /name="confirmPassword"/);
assert.doesNotMatch(modal, /短信验证码|SmsCodeField/);
assert.match(modal, /clearEnterpriseSession\(\)[\s\S]*router\.replace\('\/login'\)/);

console.info('enterprise first-login password verification passed');
