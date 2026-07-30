import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { CompanyAuthStatus } from '@nuanyi/shared-kernel';

import {
  canAccessEnterpriseSystem,
  getEnterpriseCompanyAuthGateFailureRoute,
  resolveEnterpriseCompanyAuthGateStatus,
  shouldRenderEnterpriseShellForCompanyProfile,
  toEnterpriseSessionIdentity,
} from '../enterprise-company-auth-gate';
import { EnterpriseApiError } from '../enterprise-api-error';

describe('enterprise company authentication gate', () => {
  it('blocks an account without a submitted company profile', () => {
    const status = resolveEnterpriseCompanyAuthGateStatus(null);

    assert.equal(status, 'unsubmitted');
    assert.equal(canAccessEnterpriseSystem(status), false);
  });

  it('blocks submitted and rejected company states', () => {
    assert.equal(canAccessEnterpriseSystem(CompanyAuthStatus.PlatformPending), false);
    assert.equal(canAccessEnterpriseSystem(CompanyAuthStatus.Rejected), false);
  });

  it('only allows the API-approved company status into the enterprise system', () => {
    assert.equal(canAccessEnterpriseSystem(CompanyAuthStatus.Approved), true);
  });

  it('renders the company profile in the enterprise shell only after approval', () => {
    assert.equal(shouldRenderEnterpriseShellForCompanyProfile(CompanyAuthStatus.Approved), true);
    assert.equal(shouldRenderEnterpriseShellForCompanyProfile('unsubmitted'), false);
    assert.equal(shouldRenderEnterpriseShellForCompanyProfile(CompanyAuthStatus.PlatformPending), false);
    assert.equal(shouldRenderEnterpriseShellForCompanyProfile(CompanyAuthStatus.Rejected), false);
  });

  it('uses company profile and current account API values for header identity', () => {
    const identity = toEnterpriseSessionIdentity({
      authStatus: CompanyAuthStatus.Approved,
      company: { companyName: '真实公司', companyShortName: '真实简称' },
    }, {
      accountId: 'account-1', name: '真实账号', phone: '13800000000',
    });

    assert.deepEqual(identity, {
      companyAuthStatus: CompanyAuthStatus.Approved,
      companyName: '真实公司',
      companyShortName: '真实简称',
      accountName: '真实账号',
      accountPhone: '13800000000',
    });
  });

  it('keeps 401, 403, and unavailable failures distinct at the route boundary', () => {
    assert.equal(
      getEnterpriseCompanyAuthGateFailureRoute(new EnterpriseApiError('login', '登录状态已失效', 401)),
      '/login',
    );
    assert.equal(
      getEnterpriseCompanyAuthGateFailureRoute(new EnterpriseApiError('permission', '暂无权限，请联系管理员', 403)),
      '/no-permission',
    );
    assert.equal(
      getEnterpriseCompanyAuthGateFailureRoute(new EnterpriseApiError('unavailable', '网络繁忙，刷新重试', 503)),
      undefined,
    );
  });
});
