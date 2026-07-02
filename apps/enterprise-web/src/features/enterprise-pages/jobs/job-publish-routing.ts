export const ENTERPRISE_JOB_CREATE_ROUTE = '/jobs/new';

export function buildEnterpriseJobEditRoute(jobId: string) {
  return `/jobs/${jobId}/edit`;
}
