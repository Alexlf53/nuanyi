import assert from 'node:assert/strict';
import { getJobRequirementTags } from '../src/components/job-requirement-tags.ts';

assert.deepEqual(getJobRequirementTags('学历不限', '不限'), []);
assert.deepEqual(getJobRequirementTags('大专', '不限'), ['大专']);
assert.deepEqual(getJobRequirementTags('学历不限', '3-5年'), ['3-5年']);
assert.deepEqual(getJobRequirementTags('大专', '3-5年'), ['大专', '3-5年']);

console.info('miniapp job requirement tags verification passed');
