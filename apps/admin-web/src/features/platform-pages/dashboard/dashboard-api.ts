'use client';

import { requestAdminJson } from '../shared/admin-api-client';
import type { AdminWorkbenchSummaryDto, DashboardSummary } from './dashboard-contract';

export const ADMIN_WORKBENCH_API_BASE_PATH = '/api/v1';
export const ADMIN_WORKBENCH_SUMMARY_ENDPOINT = '/admin/workbench/summary';

export class DashboardSummaryApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = 'DashboardSummaryApiError';
  }
}

export function getSafeDashboardSummaryErrorMessage(error: unknown) {
  if (error instanceof DashboardSummaryApiError) {
    if (error.status === 401) {
      return '登录状态已失效，请重新登录';
    }

    return error.status === 404 ? '工作台数据暂不可用，请稍后重试' : error.message;
  }

  return '工作台数据加载失败，请稍后重试';
}

function mapDashboardSummary(dto: AdminWorkbenchSummaryDto): DashboardSummary {
  return {
    auditTodos: [
      {
        key: 'company-onboarding-pending',
        title: '公司入驻审核',
        count: dto.audits.companyOnboardingPendingCount,
        unit: '项',
        href: '/audit/company-onboarding?tab=pending',
        description: '待处理公司入驻审核',
        tone: dto.audits.companyOnboardingPendingCount > 0 ? 'warning' : 'info',
      },
      {
        key: 'disability-certification-pending',
        title: '残疾证审核',
        count: dto.audits.disabilityCertificationPendingCount,
        unit: '项',
        href: '/audit/disability-certifications',
        description: '待处理残疾人认证审核',
        tone: dto.audits.disabilityCertificationPendingCount > 0 ? 'warning' : 'info',
      },
      {
        key: 'job-posting-pending',
        title: '职位发布审核',
        count: dto.audits.jobPostingPendingCount,
        unit: '项',
        href: '/audit/job-postings',
        description: '待处理职位发布审核',
        tone: dto.audits.jobPostingPendingCount > 0 ? 'warning' : 'info',
      },
    ],
    leadTodos: [
      {
        key: 'application-leads-pending-assignment',
        title: '待分配线索',
        count: dto.applicationLeads.pendingAssignmentCount,
        unit: '条',
        href: '/leads',
        description: `投递线索共 ${dto.applicationLeads.totalCount} 条`,
        tone: dto.applicationLeads.pendingAssignmentCount > 0 ? 'warning' : 'info',
      },
      {
        key: 'application-leads-pending-follow',
        title: '待跟进线索',
        count: dto.applicationLeads.pendingFollowCount,
        unit: '条',
        href: '/leads',
        description: '已分配，等待首次跟进',
        tone: dto.applicationLeads.pendingFollowCount > 0 ? 'warning' : 'info',
      },
      {
        key: 'application-leads-following',
        title: '跟进中线索',
        count: dto.applicationLeads.followingCount,
        unit: '条',
        href: '/leads',
        description: '正在跟进的投递线索',
        tone: 'info',
      },
    ],
    interviewTodos: [
      {
        key: 'interviews-pending-confirmation',
        title: '待确认面试',
        count: dto.interviews.pendingConfirmationCount,
        unit: '场',
        href: '/leads/interviews',
        description: `面试记录共 ${dto.interviews.totalCount} 场`,
        tone: dto.interviews.pendingConfirmationCount > 0 ? 'warning' : 'info',
      },
      {
        key: 'interviews-pending-interview',
        title: '待面试记录',
        count: dto.interviews.pendingInterviewCount,
        unit: '场',
        href: '/leads/interviews',
        description: '待执行或待记录结果的面试',
        tone: dto.interviews.pendingInterviewCount > 0 ? 'warning' : 'info',
      },
    ],
    exceptionAlerts: [
      {
        key: 'abnormal-status',
        title: '异常状态',
        detail: `${dto.abnormalStatusCount} 条记录需要人工查看`,
        href: '/leads/interviews',
        tone: dto.abnormalStatusCount > 0 ? 'danger' : 'info',
      },
    ],
    updatedAt: '实时',
  };
}

export async function fetchDashboardSummary() {
  const summary = await requestAdminJson<AdminWorkbenchSummaryDto>(ADMIN_WORKBENCH_SUMMARY_ENDPOINT, {
    basePath: ADMIN_WORKBENCH_API_BASE_PATH,
    includeAdminSessionHeader: true,
    invalidEnvelopeMessage: '工作台数据格式异常',
    createError: (message, status) => new DashboardSummaryApiError(message, status),
  });

  return mapDashboardSummary(summary);
}
