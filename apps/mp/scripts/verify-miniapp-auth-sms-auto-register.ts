import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const client = read('src/adapters/miniapp-auth-client.ts');
const session = read('src/adapters/miniapp-session.ts');
const login = read('src/pages/auth/login.vue');

assert.match(client, /MiniappSmsLoginResponseDto/);
assert.match(client, /login\/sms/);
assert.match(session, /registration !== 'registered' && response\.registration !== 'existing'/);
assert.match(session, /registration: response\.registration/);
assert.match(session, /saveMiniappSession\(response\)/);
assert.match(session, /registration !== 'registered' && response\.registration !== 'existing'[\s\S]*saveMiniappSession\(response\)/, 'registration must be validated before session persistence');
assert.match(session, /Authorization: `Bearer \$\{session\.token\}`/);
assert.doesNotMatch(session, /create.*account|register.*account|fallback|mock|fixture/i);
assert.match(login, /result\.registration/);
assert.match(login, /已自动注册并登录/);
assert.match(login, /登录失败/);
assert.match(login, /consumeMiniappPendingRoute\(\)/);

console.info('miniapp SMS auto-register verification passed');
