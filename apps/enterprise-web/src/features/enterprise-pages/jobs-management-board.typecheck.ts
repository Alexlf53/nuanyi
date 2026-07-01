import {
  CompanyAuthStatus,
  EnterpriseDataScope,
  EnterpriseRoleCode,
  JOB_DESCRIPTION_MAX_LENGTH,
  type EnterpriseSession,
  enterpriseAdminPermissions,
} from '@nuanyi/shared-kernel';

import {
  canDeleteEnterpriseJobRecord,
  enterpriseJobSalaryMaxValue,
  formatEnterpriseJobSalaryText,
} from './jobs/job-management-adapter';
import { canManageEnterpriseJobs } from './jobs/job-management-auth';

if (JOB_DESCRIPTION_MAX_LENGTH !== 5000) {
  throw new Error('Enterprise job description max length must stay aligned to 5000.');
}

if (enterpriseJobSalaryMaxValue !== 999999) {
  throw new Error('Enterprise job salary max value must stay aligned to 999999.');
}

if (formatEnterpriseJobSalaryText(12333, 45678) !== '12333 - 45678 元/月') {
  throw new Error('Enterprise job salary display must preserve raw yuan values.');
}

if (!canDeleteEnterpriseJobRecord({ auditStatus: 'draft', publishStatus: 'not_published' })) {
  throw new Error('Draft jobs must remain deletable.');
}

if (!canDeleteEnterpriseJobRecord({ auditStatus: 'rejected', publishStatus: 'not_published' })) {
  throw new Error('Rejected jobs must remain deletable.');
}

if (!canDeleteEnterpriseJobRecord({ auditStatus: 'approved', publishStatus: 'offline' })) {
  throw new Error('Offline jobs must remain deletable.');
}

if (canDeleteEnterpriseJobRecord({ auditStatus: 'platform_pending', publishStatus: 'not_published' })) {
  throw new Error('Pending audit jobs must not be deletable.');
}

if (canDeleteEnterpriseJobRecord({ auditStatus: 'approved', publishStatus: 'published' })) {
  throw new Error('Published jobs must not be deletable.');
}

function createSession(authStatus: CompanyAuthStatus): EnterpriseSession {
  return {
    account: {
      id: 'account-typecheck',
      name: '类型检查账号',
      phone: '13800000000',
    },
    company: {
      id: 'company-typecheck',
      name: '类型检查企业',
      shortName: '类型检查',
      authStatus,
    },
    roles: [EnterpriseRoleCode.Admin],
    permissions: [...enterpriseAdminPermissions],
    dataScope: EnterpriseDataScope.Company,
  };
}

if (!canManageEnterpriseJobs(createSession(CompanyAuthStatus.Approved))) {
  throw new Error('Approved companies must be able to enter job publishing.');
}

if (canManageEnterpriseJobs(createSession(CompanyAuthStatus.PlatformPending))) {
  throw new Error('Unapproved companies must be blocked from job publishing.');
}
