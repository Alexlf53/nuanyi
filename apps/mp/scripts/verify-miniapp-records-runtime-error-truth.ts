import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createMiniappRequestError } from '../src/adapters/mp-request-error.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const page = read('src/pages/records/index.vue');
const facade = read('src/adapters/application-read-facade.ts');
const request = read('src/adapters/mp-request.ts');
const errors = read('src/adapters/mp-request-error.ts');
const session = read('src/adapters/miniapp-session.ts');

assert.equal(createMiniappRequestError('登录状态已失效', 401).kind, 'unauthenticated');
assert.equal(createMiniappRequestError('无权访问', 403).kind, 'forbidden');
assert.equal(createMiniappRequestError('服务异常', 500).kind, 'server');
assert.equal(createMiniappRequestError('网络异常').kind, 'network');

assert.match(request, /createMiniappRequestError\(errorTitle, response\.statusCode\)/);
assert.match(errors, /unauthenticated[\s\S]*forbidden[\s\S]*server[\s\S]*network/);
assert.match(session, /createMiniappUnauthenticatedError/);
assert.match(facade, /登录状态已失效，请重新登录/);
assert.match(facade, /当前账号暂无权限/);
assert.match(page, /recordNotice/);
assert.match(page, /state: 'loading'[\s\S]*正在同步记录/);
assert.match(page, /记录暂时不可用[\s\S]*重试/);
assert.match(page, /let refreshPromise/);
assert.match(page, /if \(refreshPromise\) return refreshPromise/);
assert.doesNotMatch(page, /useRuntimeMock|RuntimeMockPanel|fixture|fallback 成功|mock 成功/);

console.log('miniapp records runtime error truth guard passed');
