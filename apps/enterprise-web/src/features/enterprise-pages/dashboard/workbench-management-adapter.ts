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
        key: 'jobs',
        title: '已上架职位',
        value: summary.jobs.publishedCount,
        suffix: '个',
        note: `${summary.jobs.draftCount} 个草稿，${summary.jobs.pendingAuditCount} 个待审核`,
      },
      {
        key: 'submittedApplications',
        title: '待查看简历',
        value: summary.applications.submittedCount,
        suffix: '份',
        note: '新收到的投递',
      },
      {
        key: 'viewedApplications',
        title: '已查看待处理',
        value: summary.applications.viewedCount,
        suffix: '份',
        note: '已查看，等待进一步处理',
      },
      {
        key: 'processingApplications',
        title: '继续处理中',
        value: summary.applications.continueProcessingCount,
        suffix: '份',
        note: '仍在跟进的投递',
      },
      {
        key: 'suitableApplications',
        title: '合适待邀约',
        value: summary.applications.suitablePendingInviteCount,
        suffix: '份',
        note: '建议尽快发起面试邀约',
      },
      {
        key: 'pendingInterviews',
        title: '待确认面试',
        value: summary.interviews.pendingConfirmationCount,
        suffix: '场',
        note: '等待求职者确认',
      },
      {
        key: 'todayInterviews',
        title: '今日面试',
        value: summary.interviews.todayCount,
        suffix: '场',
        note: `${summary.interviews.pendingInterviewCount} 场待面试`,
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
