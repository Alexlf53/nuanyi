import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { __miniappProfileJobExpectationTestSeams } from '../src/adapters/miniapp-preference-api.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const preferenceApiSource = readFileSync(join(root, 'src/adapters/miniapp-preference-api.ts'), 'utf8');

assert.match(
  preferenceApiSource,
  /export interface MiniappCurrentJobExpectationProfileDto \{[\s\S]*expectedPosition: string;[\s\S]*expectedCities: string\[\];[\s\S]*expectedSalary\?: string;[\s\S]*salaryMode\?: 'range' \| 'negotiable';[\s\S]*jobSeekingStatus\?: string;/,
  'profile job expectation API seam must model the profile DTO fields',
);
assert.match(
  preferenceApiSource,
  /saveMiniappProfileJobExpectation\(data: SaveMiniappJobExpectationSegmentRequestDto\)/,
  'profile job expectation PUT must keep its profile DTO boundary',
);

assert.deepEqual(
  __miniappProfileJobExpectationTestSeams.createMiniappProfileJobExpectationPayload({
    expectedPosition: ' 数据标注员 ',
    expectedCities: [' 杭州市 ', ' 绍兴市 '],
    expectedSalary: ' 6000-8000 ',
    salaryMode: 'range',
    jobSeekingStatus: ' actively_looking ',
  }),
  {
    expectedPosition: '数据标注员',
    expectedCities: ['杭州市', '绍兴市'],
    expectedSalary: '6000-8000',
    salaryMode: 'range',
    jobSeekingStatus: 'actively_looking',
  },
  'profile payload must use expectedPosition/expectedCities/expectedSalary fields',
);

console.info('miniapp preference profile contract verification passed');
