import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';

import { EnterpriseLoginSubmitButton } from './page';

describe('EnterpriseLoginSubmitButton', () => {
  it('disables and shows loading while a password or SMS login request is pending', () => {
    const idle = renderToStaticMarkup(<EnterpriseLoginSubmitButton submitting={false} />);
    const submitting = renderToStaticMarkup(<EnterpriseLoginSubmitButton submitting />);

    assert.doesNotMatch(idle, /disabled=""/);
    assert.match(submitting, /disabled=""/);
    assert.match(submitting, /ant-btn-loading/);
  });
});
