import assert from 'node:assert/strict';
import { MP_REQUEST_DEFAULT_ERROR_TITLE, resolveMpRequestErrorTitle } from '../src/adapters/mp-request-error.ts';

const defaultTitle = resolveMpRequestErrorTitle();
assert.equal(defaultTitle, MP_REQUEST_DEFAULT_ERROR_TITLE);

const jobListTitle = resolveMpRequestErrorTitle('职位加载失败');
assert.equal(jobListTitle, '职位加载失败');

for (const title of [defaultTitle, jobListTitle]) {
  assert.equal(title.includes('http://'), false);
  assert.equal(title.includes('https://'), false);
  assert.equal(title.includes('/api/'), false);
  assert.equal(title.toLowerCase().includes('token'), false);
  assert.equal(title.toLowerCase().includes('authorization'), false);
  assert.equal(title.toLowerCase().includes('header'), false);
}

console.info('miniapp request boundary verification passed');
