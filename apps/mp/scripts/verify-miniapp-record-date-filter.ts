import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { formatRecordDateRange, isValidRecordDateRange } from '../src/pages/records/record-view';

const root = fileURLToPath(new URL('..', import.meta.url));
const readSource = (path: string) => readFileSync(join(root, path), 'utf8');

const applicationApiSource = readSource('src/adapters/miniapp-application-api.ts');
const interviewApiSource = readSource('src/adapters/miniapp-interview-api.ts');
const requestSource = readSource('src/adapters/mp-request.ts');
const readFacadeSource = readSource('src/adapters/application-read-facade.ts');
const controllerSource = readSource('src/pages/records/useRecordCenterController.ts');
const pageSource = readSource('src/pages/records/index.vue');
const dateFilterSource = readSource('src/components/records/RecordDateFilter.vue');

assert.match(applicationApiSource, /startDate\?: string;[\s\S]*endDate\?: string;/, 'application API query must model date range fields');
assert.match(applicationApiSource, /if \(query\.startDate\) data\.startDate = query\.startDate;/, 'application API request must omit an empty start date');
assert.match(applicationApiSource, /if \(query\.endDate\) data\.endDate = query\.endDate;/, 'application API request must omit an empty end date');
assert.match(interviewApiSource, /startDate\?: string;[\s\S]*endDate\?: string;/, 'interview API query must model date range fields');
assert.match(interviewApiSource, /if \(query\.startDate\) data\.startDate = query\.startDate;/, 'interview API request must omit an empty start date');
assert.match(interviewApiSource, /if \(query\.endDate\) data\.endDate = query\.endDate;/, 'interview API request must omit an empty end date');
assert.match(applicationApiSource, /preserveErrorMessage: true/, 'application date validation errors must retain the API message');
assert.match(interviewApiSource, /preserveErrorMessage: true/, 'interview date validation errors must retain the API message');
assert.match(requestSource, /preserveErrorMessage[\s\S]*resolveResponseErrorTitle/, 'request seam must only preserve API error messages for explicit callers');
assert.match(readFacadeSource, /startDate: options\.startDate,[\s\S]*endDate: options\.endDate/, 'record read facade must keep date range when reading records');
assert.match(controllerSource, /const dateRange = ref<RecordDateRange>\(getCurrentMonthDateRange\(\)\)/, 'records controller must default to the current month');
assert.match(controllerSource, /\.\.\.dateRange\.value,[\s\S]*page: applicationPagination\.value\.page \+ 1/, 'application load-more must reuse active date filters');
assert.match(controllerSource, /\.\.\.dateRange\.value,[\s\S]*page: interviewPagination\.value\.page \+ 1/, 'interview load-more must reuse active date filters');
assert.match(controllerSource, /function updateDateRange\(range: RecordDateRange\)/, 'records controller must refresh through the selected date range');
assert.doesNotMatch(controllerSource, /\.filter\(/, 'records controller must not locally filter record lists');

assert.match(pageSource, /<RecordDateFilter :range="dateRange" @change="applyDateRange" \/>/, 'records page must connect the date control to the server query controller');
assert.match(pageSource, /records-page__toolbar[\s\S]*<RecordTabs[\s\S]*<RecordDateFilter/, 'record tabs and date control must share one row, with time on the right');
assert.doesNotMatch(dateFilterSource, /record-date-filter__action|>筛选</, 'the date entry must display time only');
assert.doesNotMatch(pageSource, /日期筛选暂不可用/, 'records page must not retain the date filter placeholder action');
assert.match(dateFilterSource, /mode="date"/, 'date filter must use real date pickers');
assert.match(dateFilterSource, /emit\('change', \{ \.\.\.draftRange\.value \}\)/, 'date filter must submit the selected range');
assert.match(dateFilterSource, /选择时间范围[\s\S]*开始日期[\s\S]*结束日期/);
assert.match(dateFilterSource, /formatRecordDateRange/);
assert.match(dateFilterSource, /开始日期不能晚于结束日期/);
assert.match(dateFilterSource, /return;/);
assert.match(readSource('src/pages/records/record-view.ts'), /formatRecordDateRange[\s\S]*getCurrentMonthDateRange/);
assert.equal(isValidRecordDateRange({ startDate: '2026-07-20', endDate: '2026-07-01' }), false);
assert.equal(isValidRecordDateRange({ startDate: '2026-07-01', endDate: '2026-07-20' }), true);
assert.equal(formatRecordDateRange({ startDate: '2026-07-01', endDate: '2026-07-20' }), '2026年7月1日 至 2026年7月20日');

console.info('miniapp record date filter verification passed');
