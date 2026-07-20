import type { EnterpriseWorkbenchSummaryDto, EnterpriseSession } from '@nuanyi/shared-kernel';
import {
  CompanyAuthStatus,
  EnterpriseDataScope,
  EnterpriseRoleCode,
  enterpriseHrPermissions,
} from '@nuanyi/shared-kernel';

import {
  createEnterpriseWorkbenchSessionContext,
  getEnterpriseWorkbenchSummary,
} from './dashboard/workbench-management-adapter';

const summary = {
  applications: {
    pendingCount: 2,
    submittedCount: 4,
    viewedCount: 3,
    suitablePendingInviteCount: 1,
    continueProcessingCount: 2,
  },
  interviews: {
    pendingConfirmationCount: 4,
    pendingInterviewCount: 5,
    todayCount: 6,
  },
  platformOverrideReminderCount: 7,
  jobs: {
    totalCount: 8,
    draftCount: 1,
    pendingAuditCount: 2,
    publishedCount: 3,
    offlineCount: 4,
  },
} satisfies EnterpriseWorkbenchSummaryDto;

if (summary.applications.pendingCount !== 2) {
  throw new Error('Enterprise workbench summary must use shared applications.pendingCount.');
}

const sessionContext = createEnterpriseWorkbenchSessionContext(createSession());
if (sessionContext.companyId !== 'company-1' || sessionContext.accountId !== 'account-hr') {
  throw new Error('Enterprise workbench session context must derive from enterprise session.');
}

const summaryPromise = getEnterpriseWorkbenchSummary(sessionContext);
if (!(summaryPromise instanceof Promise)) {
  throw new Error('Enterprise workbench summary accessor must stay async for API integration.');
}

function createSession(): EnterpriseSession {
  return {
    account: {
      id: 'account-hr',
      name: '企业 HR',
      phone: '13900000000',
    },
    company: {
      id: 'company-1',
      name: '暖益科技有限公司',
      shortName: '暖益科技',
      authStatus: CompanyAuthStatus.Approved,
    },
    roles: [EnterpriseRoleCode.Hr],
    permissions: [...enterpriseHrPermissions],
    dataScope: EnterpriseDataScope.Self,
  };
}
