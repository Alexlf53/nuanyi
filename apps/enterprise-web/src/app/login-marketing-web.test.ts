import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { buildEnterpriseRegistrationUrl } from './login-marketing-web';

test('builds the enterprise registration link from the marketing site origin', () => {
  assert.equal(
    buildEnterpriseRegistrationUrl('http://127.0.0.1:3008/'),
    'http://127.0.0.1:3008/care#care-contact',
  );
});

test('keeps registration available for both login modes', () => {
  const pageSource = readFileSync(new URL('./login/page.tsx', import.meta.url), 'utf8');
  const loginModeConditionalStart = pageSource.indexOf("{loginMode === 'password' ? (");
  const loginModeConditionalEnd = pageSource.indexOf(') : (', loginModeConditionalStart);
  const registrationLink = pageSource.indexOf('href={enterpriseRegistrationUrl}');

  assert.ok(loginModeConditionalStart >= 0);
  assert.ok(loginModeConditionalEnd >= 0);
  assert.ok(registrationLink > loginModeConditionalEnd);
});
