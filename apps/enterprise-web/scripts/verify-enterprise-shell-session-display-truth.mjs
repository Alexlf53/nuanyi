import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const session = readFileSync(join(root, 'src/features/enterprise-session/enterprise-session.ts'), 'utf8');
const shell = readFileSync(join(root, 'src/features/enterprise-shell/enterprise-shell.tsx'), 'utf8');
const authClient = readFileSync(join(root, 'src/features/enterprise-session/enterprise-auth-client.ts'), 'utf8');

assert.doesNotMatch(session, /name:\s*session\.accountId/);
assert.doesNotMatch(session, /name:\s*session\.companyId/);
assert.doesNotMatch(session, /shortName:\s*session\.companyId/);

[
  "return session.accountName ?? '未同步账号名称';",
  "return session.companyName ?? '待同步企业名称';",
  "return session.companyShortName ?? session.companyName ?? '待同步企业名称';",
  'accountName?: string;',
  'companyName?: string;',
  'companyShortName?: string;',
].forEach((token) => {
  assert.ok(session.includes(token), `session must retain token: ${token}`);
});

['session.account.name', 'session.company.name', 'session.company.shortName'].forEach((token) => {
  assert.ok(shell.includes(token), `shell must retain token: ${token}`);
});

assert.doesNotMatch(shell, /session\.account\.id|session\.company\.id/);
console.log('enterprise shell session display truth verification passed');
