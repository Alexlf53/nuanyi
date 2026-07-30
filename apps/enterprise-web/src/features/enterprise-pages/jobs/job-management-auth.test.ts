import assert from 'node:assert/strict';
import test from 'node:test';
import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';
import { CompanyAuthStatus } from '@nuanyi/shared-kernel';

import { canOpenEnterpriseJobPublish, canManageEnterpriseJobsFromOnboardingState } from './job-management-auth';
import type { CompanyOnboardingState } from '../company/company-onboarding-model';

function createOnboardingState(status: CompanyAuthStatus): CompanyOnboardingState {
  return {
    formValues: {
      companyName: '企业', shortName: '', creditCode: 'credit', legalPersonName: '负责人', registeredAddress: '杭州市', registeredRegion: [], address: '', recruitmentContact: '联系人', recruitmentContactPhone: '13800000000', landlinePhone: '', wechatId: '', contactEmail: '', accessibilityTags: [], logoUploaded: false, licenseUploaded: false,
    },
    review: { status },
    auditFlags: { enableThirdPartyVerification: false, enablePlatformAudit: true },
    hasOnboardingSubmission: true,
  };
}

test('认证通过且有 JobCreate 时允许发布职位', () => {
  const gate = canManageEnterpriseJobsFromOnboardingState(createOnboardingState(CompanyAuthStatus.Approved));

  assert.equal(canOpenEnterpriseJobPublish({
    apiReady: true,
    certificationGateLoading: false,
    canManageJobs: gate.canManageJobs,
    permissions: [EnterprisePermissionCode.JobCreate],
    actionRunning: false,
  }), true);
});

test('未认证或无 JobCreate 时拦截发布职位', () => {
  const pendingGate = canManageEnterpriseJobsFromOnboardingState(createOnboardingState(CompanyAuthStatus.PlatformPending));

  assert.equal(canOpenEnterpriseJobPublish({
    apiReady: true,
    certificationGateLoading: false,
    canManageJobs: pendingGate.canManageJobs,
    permissions: [EnterprisePermissionCode.JobCreate],
    actionRunning: false,
  }), false);
  assert.equal(canOpenEnterpriseJobPublish({
    apiReady: true,
    certificationGateLoading: false,
    canManageJobs: true,
    permissions: [EnterprisePermissionCode.JobView],
    actionRunning: false,
  }), false);
});
