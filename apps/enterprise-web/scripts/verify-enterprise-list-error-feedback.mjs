import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (relativePath) => readFileSync(join(root, relativePath), 'utf8');
const rolesBoard = read('src/features/enterprise-pages/roles-management-board.tsx');
const jobsBoard = read('src/features/enterprise-pages/jobs-management-board.tsx');
const jobsConfig = read('src/features/enterprise-pages/jobs-management-board.config.tsx');
const apiError = read('src/features/enterprise-session/enterprise-api-error.ts');
const transport = read('src/features/enterprise-session/enterprise-api-transport.ts');
const jobsClient = read('src/features/enterprise-pages/jobs/job-api-client.ts');

assert.match(apiError, /getEnterpriseListRequestErrorToast/);
assert.match(apiError, /error\.kind === 'permission'/);
assert.match(transport, /if \(!payload\.success \|\| payload\.data === undefined\) \{[\s\S]*handleEnterpriseLoginExpired\(error\);[\s\S]*notifyEnterpriseNetworkUnavailable\(error\);/);
assert.match(transport, /if \(error instanceof EnterpriseApiError\) throw error;/);
assert.match(jobsClient, /requestEnterpriseApiDataWithError/);

assert.doesNotMatch(rolesBoard, /\bAlert\b/);
assert.doesNotMatch(rolesBoard, /const \[error, setError\]/);
assert.doesNotMatch(rolesBoard, /getEnterpriseAccountLoadErrorMessage/);
assert.match(rolesBoard, /getEnterpriseListRequestErrorToast\(caught\)/);
assert.match(rolesBoard, /messageApi\.error\(\{ key: 'roles-load-error', content: toastMessage \}\)/);

assert.doesNotMatch(jobsBoard, /listErrorMessage|setListErrorMessage|getReadableJobsBoardError/);
assert.match(jobsBoard, /getEnterpriseListRequestErrorToast\(error\)/);
assert.match(jobsBoard, /messageApi\.error\(\{ key: 'jobs-load-error', content: toastMessage \}\)/);
assert.doesNotMatch(jobsConfig, /listErrorMessage/);
assert.match(jobsConfig, /description=\{hasSubmittedFilters \? '暂无符合条件的职位' : '暂无职位数据'\}/);

console.log('enterprise list error feedback verification passed');
