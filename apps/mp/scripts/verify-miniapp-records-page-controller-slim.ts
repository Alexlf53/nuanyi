import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(projectRoot, path), 'utf8');

const recordsPageSource = readSource('src/pages/records/index.vue');
const controllerSource = readSource('src/pages/records/useRecordCenterController.ts');
const groupsSource = readSource('src/pages/records/record-groups.ts');

assert.match(recordsPageSource, /from ['"]\.\/useRecordCenterController['"]/, 'records page must import the record center controller helper');
assert.match(recordsPageSource, /from ['"]\.\/record-view['"]/, 'records page must keep route helpers in the page-level view helper');
assert.doesNotMatch(recordsPageSource, /const applicationPagination = ref|const interviewPagination = ref|async function loadMoreApplicationRecords|async function loadMoreInterviewRecords|async function refreshRecordData/, 'records page must not keep record pagination and refresh controller logic inline');

assert.match(controllerSource, /export function useRecordCenterController/, 'record center controller helper must own records page state orchestration');
assert.match(controllerSource, /loadRecordDataWithState[\s\S]*loadInterviewRecordsWithState/, 'record center controller helper must own application and interview read flow');
assert.match(controllerSource, /applicationLoadMoreFailed[\s\S]*interviewLoadMoreFailed/, 'record center controller helper must preserve load-more failure state');
assert.match(controllerSource, /result\.source === ['"]api['"][\s\S]*applicationPagination\.value = result\.pagination[\s\S]*else[\s\S]*applicationLoadMoreFailed\.value = true/, 'application load-more must keep API success and failure branches explicit');
assert.match(controllerSource, /result\.source === ['"]api['"][\s\S]*interviewPagination\.value = result\.pagination[\s\S]*else[\s\S]*interviewLoadMoreFailed\.value = true/, 'interview load-more must keep API success and failure branches explicit');
assert.doesNotMatch(controllerSource, /fixture|mock.*success|fallback 成功|模拟成功/, 'record center controller helper must not introduce fake-success fallback paths');

assert.match(groupsSource, /export function createInterviewGroups/, 'records page interview grouping must live in a pure helper');
assert.match(groupsSource, /pending_confirmation[\s\S]*pending_interview[\s\S]*passed[\s\S]*not_passed[\s\S]*cancelled/, 'records page interview grouping helper must preserve the existing status grouping');

console.info('miniapp records page controller slim verification passed');
