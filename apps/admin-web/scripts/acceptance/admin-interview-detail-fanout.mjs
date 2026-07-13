import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const adapterSource = readFileSync(
  join(process.cwd(), 'src/features/platform-pages/interviews/interview-admin-adapter.ts'),
  'utf8',
);
const listFunctionStart = adapterSource.indexOf('export async function listAdminInterviewsFromDataSource');
const nextExport = adapterSource.indexOf('\nexport async function ', listFunctionStart + 1);
const initialReadStart = adapterSource.indexOf('async function readAdminInterviewDetailsFromApi') === -1
  ? listFunctionStart
  : adapterSource.indexOf('async function readAdminInterviewDetailsFromApi');
const initialReadSource = adapterSource.slice(initialReadStart, nextExport === -1 ? undefined : nextExport);
const listRequestCount = (initialReadSource.match(/requestAdminInterviewList\(/g) ?? []).length;

if (listRequestCount !== 1) {
  throw new Error(`Interview initial list must issue exactly one list request, found ${listRequestCount}`);
}

if (initialReadSource.includes('requestAdminInterviewDetail(')) {
  throw new Error('Interview initial list must not request per-row details');
}

if (!adapterSource.includes('export async function getAdminInterviewDetailFromDataSource')) {
  throw new Error('Interview detail must remain available through a lazy adapter boundary');
}

console.log('admin interview detail fanout regression passed: initial list request count = 1');
