import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const client = readFileSync(join(root, 'src/features/enterprise-pages/candidates/candidate-api-client.ts'), 'utf8');
const adapter = readFileSync(join(root, 'src/features/enterprise-pages/candidates/candidate-management-adapter.ts'), 'utf8');

if (!client.includes("NEXT_PUBLIC_ENTERPRISE_CANDIDATE_API_SOURCE === 'mock' ? 'mock' : 'api'")) {
  throw new Error('Candidate source must default to API and only enable mock explicitly');
}

if (!adapter.includes("if (getCandidateApiSource() === 'mock')")) {
  throw new Error('Candidate adapter must isolate mock data behind the explicit source switch');
}

['return listEnterpriseCandidatesFromApi(query);', 'return getEnterpriseCandidateFromApi(candidateId);'].forEach((token) => {
  if (!adapter.includes(token)) throw new Error(`Candidate API errors must propagate through ${token}`);
});

if (adapter.includes('catch {')) {
  throw new Error('Candidate adapter must not catch API errors and fall back to mock data');
}

console.log('enterprise candidate API truth boundary passed');
