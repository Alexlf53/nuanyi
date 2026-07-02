import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

function readSource(path: string) {
  return readFileSync(join(projectRoot, path), 'utf8');
}

const checkSource = readSource('src/pages/applications/check.vue');
const recordsSource = readSource('src/pages/records/index.vue');
const detailSource = readSource('src/pages/applications/detail.vue');
const storeSource = readSource('src/adapters/miniapp-application-record-store.ts');
const mapperSource = readSource('src/adapters/miniapp-application-record-mapper.ts');

assert.match(checkSource, /openCreatedApplicationDetail/, 'application success page must offer detail navigation');
assert.match(recordsSource, /onShow/, 'records page must refresh from adapter when shown');
assert.match(detailSource, /onLoad/, 'application detail page must load by route id');
assert.match(mapperSource, /resumeSnapshotCompletion/, 'record mapper must keep resume snapshot completion');
assert.match(storeSource, /createdApplicationRecords\.unshift/, 'record store must add created applications before fixture records');
assert.match(mapperSource, /statusText:\s*['"]已投递['"]/, 'created record must use seeker-side submitted status');
assert.doesNotMatch(`${checkSource}\n${recordsSource}\n${detailSource}`, /uni\.request/, 'application pages must not call uni.request directly');
assert.doesNotMatch(`${checkSource}\n${recordsSource}\n${detailSource}\n${storeSource}\n${mapperSource}`, /pending_assignment|pending_follow|following|completed|待分配|待跟进|跟进中|已完单/, 'application records must not expose platform lead pool states');

console.info('miniapp application record source verification passed');
