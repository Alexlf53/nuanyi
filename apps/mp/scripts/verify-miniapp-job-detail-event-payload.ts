import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const jobCard = read('src/components/JobCard.vue');
const listSection = read('src/components/jobs/JobListSection.vue');

assert.match(jobCard, /select: \[jobId: string\][\s\S]*emit\('select', job\.id\)/, 'job cards must emit the API job id through a non-native component event');
assert.doesNotMatch(jobCard, /tap: \[jobId: string\]|emit\('tap', job\.id\)/, 'job cards must not overload the miniapp native tap event with an API job id');
assert.match(listSection, /@select="\$emit\('jobTap', \$event\)"/, 'job list must forward the card selection payload as the job id');

console.info('miniapp job detail event payload verification passed');
