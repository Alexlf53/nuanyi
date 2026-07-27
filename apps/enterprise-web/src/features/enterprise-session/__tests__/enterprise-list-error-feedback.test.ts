import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  EnterpriseApiError,
  getEnterpriseListRequestErrorToast,
} from '../enterprise-api-error';

describe('enterprise list error feedback', () => {
  it('keeps login recovery with transport instead of rendering a list toast', () => {
    assert.equal(
      getEnterpriseListRequestErrorToast(new EnterpriseApiError('login', '登录状态已失效', 401)),
      undefined,
    );
  });

  it('maps permission failures to the approved permission toast', () => {
    assert.equal(
      getEnterpriseListRequestErrorToast(new EnterpriseApiError('permission', '任意服务端文案', 403)),
      '暂无权限，请联系管理员',
    );
  });

  it('leaves network failures to the transport-wide single toast', () => {
    assert.equal(
      getEnterpriseListRequestErrorToast(new EnterpriseApiError('unavailable', '网络繁忙，刷新重试', 503)),
      undefined,
    );
  });
});
