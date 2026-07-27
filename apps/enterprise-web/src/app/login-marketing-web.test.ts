import assert from 'node:assert/strict';
import test from 'node:test';

import { buildEnterpriseRegistrationUrl } from './login-marketing-web';

test('builds the enterprise registration link from the marketing site origin', () => {
  assert.equal(
    buildEnterpriseRegistrationUrl('http://127.0.0.1:3008/'),
    'http://127.0.0.1:3008/care#care-contact',
  );
});
