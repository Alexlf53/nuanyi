import { AuditType } from '@nuanyi/shared-kernel';
import { jobAuditApiEndpoints } from './job-audit-api';

const expectedJobAuditApiEndpoints = {
  list: 'GET /api/v1/admin/job-posting-audit-tasks',
  detail: 'GET /api/v1/admin/job-posting-audit-tasks/:auditTaskId',
  review: 'POST /api/v1/admin/job-posting-audit-tasks/:auditTaskId/reviews',
  logs: 'GET /api/v1/admin/job-posting-audit-tasks/:auditTaskId/logs',
} as const satisfies typeof jobAuditApiEndpoints;

Object.keys(expectedJobAuditApiEndpoints).forEach((key) => {
  const action = key as keyof typeof expectedJobAuditApiEndpoints;

  if (jobAuditApiEndpoints[action] !== expectedJobAuditApiEndpoints[action]) {
    throw new Error(`Job audit endpoint contract drifted: ${action}`);
  }
});

if (AuditType.JobPosting !== 'job_posting') {
  throw new Error('Job audit must use shared-kernel AuditType.JobPosting.');
}
