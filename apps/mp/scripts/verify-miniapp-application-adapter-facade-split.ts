import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(projectRoot, path), 'utf8');

const adapterSource = readSource('src/adapters/application-adapter.ts');
const readFacadeSource = readSource('src/adapters/application-read-facade.ts');
const commandFacadeSource = readSource('src/adapters/application-command-facade.ts');

assert.match(adapterSource, /from ['"]\.\/application-command-facade['"]/, 'application adapter must re-export the command facade');
assert.match(adapterSource, /from ['"]\.\/application-read-facade['"]/, 'application adapter must re-export the read facade');
assert.doesNotMatch(adapterSource, /fetchMiniappApplicationRecordDetail|fetchMiniappApplicationRecords|fetchMiniappInterviews|precheckMiniappApplication|createMiniappApplication/, 'application adapter entry must stay thin and must not hold API wiring after the split');

assert.match(readFacadeSource, /export async function loadRecordDataWithState/, 'application read facade must own the record list read chain');
assert.match(readFacadeSource, /export async function loadInterviewRecordsWithState/, 'application read facade must own the interview list read chain');
assert.match(readFacadeSource, /export async function loadApplicationDetailWithState/, 'application read facade must own the detail read chain');
assert.match(readFacadeSource, /source:\s*['"]api['"][\s\S]*source:\s*['"]fallback['"]/, 'application read facade must keep explicit api and fallback source branches');
assert.match(readFacadeSource, /notice:\s*recordReadFallbackNotice|notice:\s*interviewReadFallbackNotice|notice:\s*applicationDetailReadFallbackNotice|notice:\s*interviewDetailReadFallbackNotice/, 'application read facade must centralize candidate-facing fallback notice copy');
assert.doesNotMatch(readFacadeSource, /fixture|mock.*success|模拟成功|兜底成功/, 'application read facade must not introduce mock or fake-success fallback paths');

assert.match(commandFacadeSource, /export function getApplicationCheckData/, 'application command facade must own application check seed data');
assert.match(commandFacadeSource, /export async function loadApplicationCheckData/, 'application command facade must own runtime check data hydration');
assert.match(commandFacadeSource, /export async function precheckApplication/, 'application command facade must own precheck');
assert.match(commandFacadeSource, /export async function createApplication/, 'application command facade must own create');
assert.doesNotMatch(commandFacadeSource, /loadRecordDataWithState|loadInterviewRecordsWithState|loadApplicationDetailWithState/, 'application command facade must stay out of record and detail read concerns');

console.info('miniapp application adapter facade split verification passed');
