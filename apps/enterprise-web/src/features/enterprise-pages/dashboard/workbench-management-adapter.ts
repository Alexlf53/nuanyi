import type { EnterpriseSession } from '@nuanyi/shared-kernel';

import type {
  EnterpriseWorkbenchSessionContext,
  EnterpriseWorkbenchSummaryViewModel,
} from './workbench-contract';
import { getEnterpriseWorkbenchSummaryFromApi } from './workbench-api-client';

export type {
  EnterpriseWorkbenchSessionContext,
  EnterpriseWorkbenchSummaryViewModel,
} from './workbench-contract';

export function createEnterpriseWorkbenchSessionContext(
  session: EnterpriseSession,
): EnterpriseWorkbenchSessionContext {
  return {
    companyId: session.company.id,
    accountId: session.account.id,
  };
}

export async function getEnterpriseWorkbenchSummary(
  sessionContext: EnterpriseWorkbenchSessionContext,
): Promise<EnterpriseWorkbenchSummaryViewModel> {
  ensureEnterpriseWorkbenchSessionContext(sessionContext);
  const summary = await getEnterpriseWorkbenchSummaryFromApi(sessionContext);
  return toEnterpriseWorkbenchSummaryViewModel(summary);
}

export function ensureEnterpriseWorkbenchSessionContext(
  sessionContext: EnterpriseWorkbenchSessionContext,
): asserts sessionContext is EnterpriseWorkbenchSessionContext {
  if (!sessionContext.companyId || !sessionContext.accountId) {
    throw new Error('请重新登录后再查看工作台');
  }
}

function toEnterpriseWorkbenchSummaryViewModel(
  summary: EnterpriseWorkbenchSummaryViewModel['raw'],
): EnterpriseWorkbenchSummaryViewModel {
  const pendingApplications =
    summary.applications.pendingCount
    + summary.applications.viewedCount
    + summary.applications.suitablePendingInviteCount;
  const pendingInterviews =
    summary.interviews.pendingConfirmationCount
    + summary.interviews.pendingInterviewCount;

  return {
    raw: summary,
    cards: [
      {
        key: 'applications',
        title: '待处理投递',
        value: pendingApplications,
        suffix: '份',
        note: `${summary.applications.viewedCount} 份已查看，${summary.applications.suitablePendingInviteCount} 份合适待邀约`,
        href: '/applications',
      },
      {
        key: 'interviews',
        title: '面试待办',
        value: pendingInterviews,
        suffix: '场',
        note: `${summary.interviews.pendingConfirmationCount} 场待确认，${summary.interviews.pendingInterviewCount} 场待面试`,
        href: '/interviews',
      },
      {
        key: 'jobs',
        title: '职位概览',
        value: summary.jobs.totalCount,
        suffix: '个',
        note: `${summary.jobs.publishedCount} 个已上架，${summary.jobs.pendingAuditCount} 个待审核`,
        href: '/jobs',
      },
      {
        key: 'platform',
        title: '平台提醒',
        value: summary.platformOverrideReminderCount,
        suffix: '条',
        note: '平台客服协助处理后需要企业侧确认的记录',
        href: '/applications',
      },
    ],
    todoItems: [
      {
        key: 'applications',
        title: '处理收到的简历',
        description: `当前有 ${pendingApplications} 份投递需要继续判断`,
        href: '/applications',
        status: pendingApplications > 0 ? 'processing' : 'default',
      },
      {
        key: 'interviews',
        title: '查看面试安排',
        description: `今日 ${summary.interviews.todayCount} 场面试，${pendingInterviews} 场仍待处理`,
        href: '/interviews',
        status: pendingInterviews > 0 ? 'warning' : 'default',
      },
      {
        key: 'jobs',
        title: '管理职位状态',
        description: `${summary.jobs.draftCount} 个草稿，${summary.jobs.pendingAuditCount} 个待审核，${summary.jobs.offlineCount} 个已下架`,
        href: '/jobs',
        status: summary.jobs.pendingAuditCount > 0 ? 'processing' : 'default',
      },
      {
        key: 'platform',
        title: '查看平台协助记录',
        description: `${summary.platformOverrideReminderCount} 条平台客服协助处理记录`,
        href: '/applications',
        status: summary.platformOverrideReminderCount > 0 ? 'warning' : 'default',
      },
    ],
  };
}
