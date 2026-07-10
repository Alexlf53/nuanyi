export type DashboardTodoTone = 'info' | 'warning' | 'danger';

export type AdminWorkbenchSummaryDto = {
  audits: {
    companyOnboardingPendingCount: number;
    disabilityCertificationPendingCount: number;
    jobPostingPendingCount: number;
  };
  applicationLeads: {
    totalCount: number;
    pendingAssignmentCount: number;
    pendingFollowCount: number;
    followingCount: number;
  };
  interviews: {
    totalCount: number;
    pendingConfirmationCount: number;
    pendingInterviewCount: number;
  };
  abnormalStatusCount: number;
};

export type DashboardTodoCard = {
  key: string;
  title: string;
  count: number;
  unit: string;
  href: string;
  description: string;
  tone: DashboardTodoTone;
};

export type DashboardReminder = {
  key: string;
  title: string;
  detail: string;
  href: string;
  tone: DashboardTodoTone;
};

export type DashboardSummary = {
  auditTodos: DashboardTodoCard[];
  leadTodos: DashboardTodoCard[];
  interviewTodos: DashboardTodoCard[];
  exceptionAlerts: DashboardReminder[];
  updatedAt: string;
};
