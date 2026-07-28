import assert from 'node:assert/strict';
import { buildWorkEndYearOptions, createWorkEndMonth } from '../src/subpackages/resume/work-experience-period.ts';

assert.deepEqual(buildWorkEndYearOptions(new Date(2026, 6), 3), ['至今', '2026', '2025', '2024']);
assert.equal(createWorkEndMonth('至今', '07'), null);
assert.equal(createWorkEndMonth('2026', '07'), '2026-07');

console.info('miniapp work experience period verification passed');
