import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { formatAdminDateTime } from './admin-date-time';

describe('admin date time display', () => {
  it('renders API UTC timestamps as Beijing time without ISO metadata', () => {
    assert.equal(formatAdminDateTime('2026-07-31T11:11:29.696Z'), '2026-07-31 19:11:29');
  });

  it('rejects an invalid API timestamp', () => {
    assert.throws(() => formatAdminDateTime('not-a-timestamp'), RangeError);
  });
});
