import { readFile } from 'node:fs/promises';

const shellPath = new URL('../src/features/enterprise-shell/enterprise-shell.tsx', import.meta.url);
const clientPath = new URL('../src/features/enterprise-shell/company-member-grade-client.ts', import.meta.url);
const transportPath = new URL('../src/features/enterprise-session/enterprise-api-transport.ts', import.meta.url);

const [shell, client, transport] = await Promise.all([
  readFile(shellPath, 'utf8'),
  readFile(clientPath, 'utf8'),
  readFile(transportPath, 'utf8'),
]);

const requiredShellTokens = [
  'useCompanyMemberGrade',
  '会员等级加载中',
  '会员等级未加载',
];

for (const token of requiredShellTokens) {
  if (!shell.includes(token)) {
    throw new Error(`enterprise-shell.tsx must include ${token}`);
  }
}

const requiredClientTokens = [
  "'/enterprise/member-grade'",
  'requestEnterpriseApiData',
  'getEnterpriseAuthSessionFromBrowser',
];

for (const token of requiredClientTokens) {
  if (!client.includes(token)) {
    throw new Error(`company-member-grade-client.ts must include ${token}`);
  }
}

if (/普通会员|高级会员|尊享会员|mock/i.test(client)) {
  throw new Error('Company member grade client must not hardcode private tiers or mock success.');
}

if (!transport.includes('`/api/v1${apiPath}`')) {
  throw new Error('Enterprise member grade must resolve to the /api/v1 transport path.');
}

console.log('enterprise topbar company member grade guard passed');
