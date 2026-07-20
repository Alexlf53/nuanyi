import type { EnterpriseWorkbenchSummaryDto } from '@nuanyi/shared-kernel';

export interface EnterpriseWorkbenchSessionContext {
  companyId: string;
  accountId: string;
}

export interface EnterpriseWorkbenchSummaryViewModel {
  raw: EnterpriseWorkbenchSummaryDto;
  cards: Array<{
    key: 'jobs' | 'submittedApplications' | 'viewedApplications' | 'suitableApplications' | 'processingApplications' | 'pendingInterviews' | 'todayInterviews';
    title: string;
    value: number;
    suffix: string;
    note: string;
  }>;
  todoItems: Array<{
    key: string;
    title: string;
    description: string;
    href: '/applications' | '/interviews' | '/jobs';
    status: 'success' | 'processing' | 'warning' | 'error' | 'default';
  }>;
}
