import assert from 'node:assert/strict';
import { formatJobCardDistance } from '../src/components/job-card-display';

assert.equal(formatJobCardDistance('999.8千米'), '距住址999.8千米');
assert.equal(formatJobCardDistance(''), '');
assert.equal(formatJobCardDistance('距离待同步'), '');

console.info('job card distance display passed');
