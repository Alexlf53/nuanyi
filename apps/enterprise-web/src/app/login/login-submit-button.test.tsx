import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';

import { EnterpriseLoginSubmitButton } from './enterprise-login-submit-button';
import { runEnterpriseLoginOnce } from './login-submit-lock';

describe('EnterpriseLoginSubmitButton', () => {
  it('disables and shows loading while a password or SMS login request is pending', () => {
    const idle = renderToStaticMarkup(<EnterpriseLoginSubmitButton submitting={false} />);
    const submitting = renderToStaticMarkup(<EnterpriseLoginSubmitButton submitting />);

    assert.doesNotMatch(idle, /disabled=""/);
    assert.match(submitting, /disabled=""/);
    assert.match(submitting, /ant-btn-loading/);
  });

  it('sends only one request for consecutive submits and releases the lock after failure', async () => {
    const inFlight = { current: false };
    let requestCount = 0;
    let completeRequest: (() => void) | undefined;
    const request = () => {
      requestCount += 1;
      return new Promise<void>((resolve) => {
        completeRequest = resolve;
      });
    };

    const first = runEnterpriseLoginOnce(inFlight, request);
    const second = runEnterpriseLoginOnce(inFlight, request);

    assert.equal(requestCount, 1);
    assert.equal(await second, false);
    completeRequest?.();
    assert.equal(await first, true);
    assert.equal(inFlight.current, true);

    const retryLock = { current: false };
    await assert.rejects(
      runEnterpriseLoginOnce(retryLock, async () => {
        throw new Error('登录失败');
      }),
    );
    assert.equal(retryLock.current, false);
    assert.equal(await runEnterpriseLoginOnce(retryLock, async () => undefined), true);
  });
});
