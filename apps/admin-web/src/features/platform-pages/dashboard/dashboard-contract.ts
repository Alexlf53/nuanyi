export type DashboardTodoTone = 'info' | 'warning' | 'danger';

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

export type DashboardSummaryDto = DashboardSummary;
