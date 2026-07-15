import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const transportPath = join(root, 'src/features/enterprise-session/enterprise-api-transport.ts');
const candidatePath = join(root, 'src/features/enterprise-pages/candidates/candidate-api-client.ts');
const workbenchPath = join(root, 'src/features/enterprise-pages/dashboard/workbench-api-client.ts');
const jobPath = join(root, 'src/features/enterprise-pages/jobs/job-api-client.ts');
const deliveryPath = join(root, 'src/features/enterprise-pages/applications/delivery-api-client.ts');
const interviewPath = join(root, 'src/features/enterprise-pages/interviews/interview-api-client.ts');
const companyPath = join(root, 'src/features/enterprise-pages/company/company-onboarding-api-adapter.ts');
const companyFilePath = join(root, 'src/features/enterprise-pages/company/company-file-client.ts');

if (!existsSync(transportPath)) {
  throw new Error('Enterprise API transport must exist');
}

const transport = readFileSync(transportPath, 'utf8');
const candidate = readFileSync(candidatePath, 'utf8');
const workbench = readFileSync(workbenchPath, 'utf8');
const job = readFileSync(jobPath, 'utf8');
const delivery = readFileSync(deliveryPath, 'utf8');
const interview = readFileSync(interviewPath, 'utf8');
const company = readFileSync(companyPath, 'utf8');
const companyFile = readFileSync(companyFilePath, 'utf8');

['resolveEnterpriseApiUrl', 'requestEnterpriseApi', 'resolveEnterpriseApiError', 'buildEnterpriseApiHeaders'].forEach((token) => {
  if (!transport.includes(token)) throw new Error(`Enterprise API transport must retain ${token}`);
});

for (const [name, client] of [['candidate', candidate], ['workbench', workbench]]) {
  if (!client.includes('requestEnterpriseApi')) throw new Error(`${name} client must reuse Enterprise API transport`);
  if (client.includes('fetch(')) throw new Error(`${name} client must not fetch directly`);
  if (client.includes('normalizeClientApiBaseUrl')) throw new Error(`${name} client must not resolve base URLs directly`);
}

['fromCandidateListItemDto', 'fromCandidateDetailDto'].forEach((token) => {
  if (!candidate.includes(token)) throw new Error(`Candidate client must retain ${token}`);
});

if (!workbench.includes('toReadableEnterpriseWorkbenchApiError')) {
  throw new Error('Workbench client must retain its error presentation mapping');
}

for (const [name, client] of [
  ['job', job],
  ['delivery', delivery],
  ['interview', interview],
  ['company', company],
  ['company-file', companyFile],
]) {
  if (!client.includes('buildEnterpriseApiHeaders')) {
    throw new Error(`${name} client must reuse buildEnterpriseApiHeaders`);
  }
  if (!client.includes('resolveEnterpriseApiUrl')) {
    throw new Error(`${name} client must reuse resolveEnterpriseApiUrl`);
  }
}

console.log('enterprise API transport unification boundary passed');
