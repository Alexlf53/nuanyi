import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const featureRoot = join(root, 'src/features/platform-pages');

function collectFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    return statSync(path).isDirectory() ? collectFiles(path) : [path];
  });
}

const sources = collectFiles(featureRoot)
  .filter((path) => /\.(?:ts|tsx)$/u.test(path) && !path.endsWith('.typecheck.ts'))
  .map((path) => ({ path, source: readFileSync(path, 'utf8') }));

for (const { path, source } of sources) {
  if (source.includes('requestAdminJson') && !path.endsWith('admin-api-client.ts') && !source.includes('requireAdminBearer: true')) {
    throw new Error(`Protected platform client must require the shared admin Bearer transport: ${path}`);
  }

  if (/ADMIN_SESSION_ACCOUNT_HEADER|getAdminSessionAccountId|x-admin-session-account-id|ADMIN_SESSION_ROLE_HEADER|getAdminSessionRoleCode|x-admin-session-role-code/u.test(source)) {
    throw new Error(`Platform business source must not use account/role headers as auth truth: ${path}`);
  }
}

const directFetchFiles = sources.filter(({ source }) => source.includes('fetch('));
const allowedDirectFetch = ['admin-auth-client.ts', 'admin-api-client.ts'];
for (const { path } of directFetchFiles) {
  if (!allowedDirectFetch.some((name) => path.endsWith(name))) {
    throw new Error(`Platform protected client must not bypass requestAdminJson/requestAdminResponse: ${path}`);
  }
}

const transport = readFileSync(join(featureRoot, 'shared/admin-api-client.ts'), 'utf8');
for (const token of [
  'export async function requestAdminJson',
  'export async function requestAdminResponse',
  'redirectToAdminLoginAfter401()',
  'Authorization: `Bearer ${session.token}`',
]) {
  if (!transport.includes(token)) {
    throw new Error(`Shared admin transport coverage boundary missing: ${token}`);
  }
}

console.log(`admin auth session transport coverage passed: ${sources.length} platform sources`);
