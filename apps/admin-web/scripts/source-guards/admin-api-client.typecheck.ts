import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();

const sharedClientSource = readFileSync(join(projectRoot, 'src/features/platform-pages/shared/admin-api-client.ts'), 'utf8');
const disabilityClientSource = readFileSync(
  join(projectRoot, 'src/features/platform-pages/audit/disability-certification-audit-client.ts'),
  'utf8',
);
const leadPoolClientSource = readFileSync(
  join(projectRoot, 'src/features/platform-pages/leads/lead-pool-api-client.ts'),
  'utf8',
);
const jobAuditClientSource = readFileSync(
  join(projectRoot, 'src/features/platform-pages/audit/job-audit-client.ts'),
  'utf8',
);
const leadPoolActionApiSource = readFileSync(
  join(projectRoot, 'src/features/platform-pages/leads/lead-pool-action-api.ts'),
  'utf8',
);
const disabilityPageSource = readFileSync(
  join(projectRoot, 'src/features/platform-pages/audit/disability-certification-audit-page.tsx'),
  'utf8',
);
const leadsPageSource = readFileSync(join(projectRoot, 'src/features/platform-pages/leads/leads-page.tsx'), 'utf8');
const jobAuditPageSource = readFileSync(
  join(projectRoot, 'src/features/platform-pages/audit/job-audit-page.tsx'),
  'utf8',
);

[
  'export function getAdminApiBaseUrl',
  'export function buildAdminApiUrl',
  'export function getAdminSession',
  'export function clearAdminSession',
  'export async function readAdminApiErrorMessage',
  'export function isAdminApiResponseEnvelope',
  'export async function requestAdminJson',
  'export async function requestAdminResponse',
  'fetch(buildAdminApiUrl(path, basePath)',
  'NEXT_PUBLIC_API_BASE_URL',
  'nuanyi.admin.session',
  'Authorization: `Bearer ${session.token}`',
].forEach((requiredToken) => {
  if (!sharedClientSource.includes(requiredToken)) {
    throw new Error(`Shared admin API client boundary is missing: ${requiredToken}`);
  }
});

[
  ['disability certification audit client', disabilityClientSource],
  ['lead pool API client', leadPoolClientSource],
  ['job audit client', jobAuditClientSource],
].forEach(([label, source]) => {
  if (!source.includes('requestAdminJson')) {
    throw new Error(`${label} must use shared requestAdminJson.`);
  }

  [
    'function getApiBaseUrl',
    'function buildApiUrl',
    'async function readErrorMessage',
    'function isApiResponseEnvelope',
    'fetch(',
  ].forEach((forbiddenToken) => {
    if (source.includes(forbiddenToken)) {
      throw new Error(`${label} must not copy shared admin API client helper: ${forbiddenToken}`);
    }
  });
});

if (!leadPoolClientSource.includes('requireAdminBearer: true')) {
  throw new Error('Lead pool API client must keep admin session header via shared client option.');
}

if (!disabilityClientSource.includes('requireAdminBearer: true')) {
  throw new Error('Disability certification audit client must keep admin session header via shared client option.');
}

if (!disabilityClientSource.includes('new DisabilityCertificationAuditApiError(message, status)')) {
  throw new Error('Disability certification client must keep its domain error class through shared client.');
}

if (!leadPoolClientSource.includes('new LeadPoolApiError(message, status)')) {
  throw new Error('Lead pool client must keep its domain error class through shared client.');
}

if (!jobAuditClientSource.includes('new JobAuditApiError(message, status)')) {
  throw new Error('Job audit client must keep its domain error class through shared client.');
}

if (!leadPoolActionApiSource.includes('requestJson<ApplicationLeadDto>')) {
  throw new Error('Lead pool write actions must continue through lead-pool-api-client requestJson.');
}

[
  ['disability certification page', disabilityPageSource],
  ['lead pool page', leadsPageSource],
  ['job audit page', jobAuditPageSource],
].forEach(([label, source]) => {
  if (source.includes('fetch(') || source.includes('/api/v1')) {
    throw new Error(`${label} must not fetch directly; API access belongs to adapters.`);
  }
});

const legacyApiClientCopies = [
  'apps/admin-web/src/features/platform-pages/audit/company-onboarding-api.ts',
] as const;

if (legacyApiClientCopies.length !== 1) {
  throw new Error('Legacy admin API client copy list must stay explicit until migrated.');
}
