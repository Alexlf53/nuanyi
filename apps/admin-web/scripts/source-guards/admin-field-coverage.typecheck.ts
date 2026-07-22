import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const officialLeadPage = readFileSync(join(projectRoot, 'src/features/platform-pages/official-leads/official-leads-page.tsx'), 'utf8');
const entityApi = readFileSync(join(projectRoot, 'src/features/platform-pages/candidates/candidate-pool-api.ts'), 'utf8');

for (const token of [
  'officialLeadCompletionReasonLabelMap[detail.completionReason]',
  'label="完单原因"',
]) {
  if (!officialLeadPage.includes(token)) {
    throw new Error(`Official lead details must display completed lead completion reason: ${token}`);
  }
}

for (const token of [
  "['审核完成时间', 'reviewedAt']",
  "['驳回原因', 'rejectReason']",
]) {
  const occurrences = entityApi.split(token).length - 1;
  if (occurrences < 2) {
    throw new Error(`Company and job audit summaries must retain API field: ${token}`);
  }
}

console.log('admin field coverage guard passed');
