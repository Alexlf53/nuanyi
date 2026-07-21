import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const clientSource = readFileSync(join(projectRoot, 'src/features/platform-pages/official-leads/official-leads-api-client.ts'), 'utf8');
const pageSource = readFileSync(join(projectRoot, 'src/features/platform-pages/official-leads/official-leads-page.tsx'), 'utf8');
const contractSource = readFileSync(join(projectRoot, 'src/features/platform-pages/official-leads/official-leads-contract.ts'), 'utf8');

[
  'contactTarget: payload.contactTarget',
  'requireAdminBearer: true',
  'OfficialLeadsApiError',
].forEach((requiredToken) => {
  if (!clientSource.includes(requiredToken)) {
    throw new Error(`Official lead followup adapter must preserve typed target and transport boundary: ${requiredToken}`);
  }
});

[
  "kind === 'company_onboarding' ? 'enterprise' : 'jobseeker'",
  "contactTarget: kind === 'company_onboarding' ? 'enterprise' : 'jobseeker'",
].forEach((requiredToken) => {
  if (!pageSource.includes(requiredToken)) {
    throw new Error(`Official lead page must derive followup target from the lead kind: ${requiredToken}`);
  }
});

if (!contractSource.includes("contactTarget: 'enterprise' | 'jobseeker'")) {
  throw new Error('Official lead contract must keep the explicit followup target union.');
}

if (clientSource.includes("contactTarget: 'jobseeker'")) {
  throw new Error('Official lead followup adapter must not force jobseeker for every lead.');
}

console.log('admin official lead followup target guard passed');
