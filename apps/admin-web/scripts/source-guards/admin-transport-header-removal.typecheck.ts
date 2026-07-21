import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const sources = {
  transport: readFileSync(join(projectRoot, 'src/features/platform-pages/shared/admin-api-client.ts'), 'utf8'),
  officialLeads: readFileSync(join(projectRoot, 'src/features/platform-pages/official-leads/official-leads-api-client.ts'), 'utf8'),
  entities: readFileSync(join(projectRoot, 'src/features/platform-pages/candidates/candidate-pool-api.ts'), 'utf8'),
  interviews: readFileSync(join(projectRoot, 'src/features/platform-pages/interviews/interview-admin-client.ts'), 'utf8'),
} as const;

if (!sources.transport.includes('Authorization: `Bearer ${session.token}`')) {
  throw new Error('Admin transport must remain the sole Bearer authorization seam.');
}

[
  ['official leads', sources.officialLeads, 'OfficialLeadsApiError'],
  ['entity management', sources.entities, 'EntityManagementApiError'],
  ['interviews', sources.interviews, 'AdminInterviewApiError'],
].forEach(([name, source, errorType]) => {
  if (!(source as string).includes('requireAdminBearer: true') || !(source as string).includes('requestAdminJson') || !(source as string).includes(errorType as string)) {
    throw new Error(`${name} must use shared transport and a structured API error.`);
  }
});

[
  'x-admin-session-account-id',
  'ADMIN_SESSION_ACCOUNT_HEADER',
  'getAdminSessionAccountId',
  'accountId:',
].forEach((forbiddenToken) => {
  [sources.officialLeads, sources.entities, sources.interviews].forEach((source) => {
    if (source.includes(forbiddenToken)) {
      throw new Error(`Admin business client must not write or depend on account header: ${forbiddenToken}`);
    }
  });
});

if (!sources.interviews.includes('function requestInterviewJson<T>') || sources.interviews.includes('new Error(`${status}:${message}`)')) {
  throw new Error('Interview client must retain one structured Bearer transport boundary.');
}

console.log('admin transport header removal guard passed');
