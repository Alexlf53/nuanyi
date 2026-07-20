import type { EnterpriseWorkbenchSummaryDto } from '@nuanyi/shared-kernel';

export interface EnterpriseWorkbenchSessionContext {
  companyId: string;
  accountId: string;
}

export type EnterpriseWorkbenchFunnelStage = 'jobs' | 'applications' | 'interviews';

export interface EnterpriseWorkbenchSummaryViewModel {
  raw: EnterpriseWorkbenchSummaryDto;
  cards: Array<{
    key: 'draftJobs' | 'pendingAuditJobs' | 'publishedJobs' | 'submittedApplications' | 'viewedApplications' | 'suitableApplications' | 'processingApplications' | 'pendingInterviews' | 'todayInterviews';
    stage: EnterpriseWorkbenchFunnelStage;
    title: string;
    value: number;
    suffix: string;
  }>;
  todoItems: Array<{
    key: string;
    title: string;
    description: string;
    href: '/applications' | '/interviews' | '/jobs';
    status: 'success' | 'processing' | 'warning' | 'error' | 'default';
  }>;
}
