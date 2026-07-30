import type { EnterpriseJobBatchPublishResponseDto, EnterpriseSession } from '@nuanyi/shared-kernel';

import type {
  EnterpriseJobDraftInput,
  EnterpriseJobListQuery,
  EnterpriseJobListResult,
  EnterpriseJobRecord,
  EnterpriseJobSessionContext,
} from './job-contract';
import {
  batchPublishEnterpriseJobsFromApi,
  deleteEnterpriseJobFromApi,
  publishEnterpriseJobFromApi,
  saveEnterpriseJobDraftFromApi,
  submitEnterpriseJobForReviewFromApi,
  unpublishEnterpriseJobFromApi,
} from './job-actions';
import {
  deleteEnterpriseJobAddressFromApi,
  listEnterpriseJobAddressesFromApi,
  saveEnterpriseJobAddressFromApi,
} from './job-address-book-api';
import type { EnterpriseJobAddressCreateValues, EnterpriseJobAddressOption } from './job-publish-address-book';
import {
  ensureEnterpriseJobSessionContext,
  getEnterpriseJobFromApi,
  listEnterpriseJobsFromApi,
} from './job-api-client';

export type {
  EnterpriseJobAction,
  EnterpriseJobAuditStatus,
  EnterpriseJobDraftInput,
  EnterpriseJobListQuery,
  EnterpriseJobListResult,
  EnterpriseJobPublishStatus,
  EnterpriseJobRecord,
  EnterpriseJobSalaryMode,
  EnterpriseJobSalaryRange,
  EnterpriseJobSessionContext,
} from './job-contract';

export {
  enterpriseJobDefaultSalaryMonths,
  enterpriseJobSalaryMaxValue,
  enterpriseJobSalaryMonthsOptions,
} from './job-contract';

export {
  canDeleteEnterpriseJobRecord,
  formatEnterpriseJobSalaryText,
  mapEnterpriseJobDraftInputForTypecheck,
} from './job-mapper';

export function createEnterpriseJobSessionContext(session: EnterpriseSession): EnterpriseJobSessionContext {
  return {
    companyId: session.company.id,
    companyName: session.company.name,
    companyAuthStatus: session.company.authStatus,
    accountId: session.account.id,
    permissions: session.permissions,
  };
}

export async function listEnterpriseJobs(query: EnterpriseJobListQuery, sessionContext: EnterpriseJobSessionContext): Promise<EnterpriseJobListResult> {
  ensureEnterpriseJobSessionContext(sessionContext);
  return listEnterpriseJobsFromApi(query, sessionContext);
}

export async function getEnterpriseJob(jobId: string, sessionContext: EnterpriseJobSessionContext): Promise<EnterpriseJobRecord> {
  ensureEnterpriseJobSessionContext(sessionContext);
  return getEnterpriseJobFromApi(jobId, sessionContext);
}

export async function saveEnterpriseJobDraft(input: EnterpriseJobDraftInput, sessionContext: EnterpriseJobSessionContext): Promise<EnterpriseJobRecord> {
  ensureEnterpriseJobSessionContext(sessionContext);
  return saveEnterpriseJobDraftFromApi(input, sessionContext);
}

export async function submitEnterpriseJobForReview(jobId: string, sessionContext: EnterpriseJobSessionContext): Promise<EnterpriseJobRecord> {
  ensureEnterpriseJobSessionContext(sessionContext);
  return submitEnterpriseJobForReviewFromApi(jobId, sessionContext);
}

export async function publishEnterpriseJob(jobId: string, sessionContext: EnterpriseJobSessionContext): Promise<EnterpriseJobRecord> {
  ensureEnterpriseJobSessionContext(sessionContext);
  return publishEnterpriseJobFromApi(jobId, sessionContext);
}

export async function batchPublishEnterpriseJobs(
  jobIds: string[],
  sessionContext: EnterpriseJobSessionContext,
): Promise<EnterpriseJobBatchPublishResponseDto> {
  return batchPublishEnterpriseJobsFromApi(jobIds, sessionContext);
}

export async function unpublishEnterpriseJob(jobId: string, sessionContext: EnterpriseJobSessionContext): Promise<EnterpriseJobRecord> {
  ensureEnterpriseJobSessionContext(sessionContext);
  return unpublishEnterpriseJobFromApi(jobId, sessionContext);
}

export async function deleteEnterpriseJob(jobId: string, sessionContext: EnterpriseJobSessionContext): Promise<void> {
  ensureEnterpriseJobSessionContext(sessionContext);
  await deleteEnterpriseJobFromApi(jobId, sessionContext);
}

export async function listEnterpriseJobAddresses(
  sessionContext: EnterpriseJobSessionContext,
): Promise<EnterpriseJobAddressOption[]> {
  ensureEnterpriseJobSessionContext(sessionContext);
  return listEnterpriseJobAddressesFromApi(sessionContext);
}

export async function saveEnterpriseJobAddress(
  values: EnterpriseJobAddressCreateValues,
  addressId: string | undefined,
  sessionContext: EnterpriseJobSessionContext,
): Promise<EnterpriseJobAddressOption> {
  ensureEnterpriseJobSessionContext(sessionContext);
  return saveEnterpriseJobAddressFromApi(values, addressId, sessionContext);
}

export async function deleteEnterpriseJobAddress(
  addressId: string,
  sessionContext: EnterpriseJobSessionContext,
): Promise<void> {
  ensureEnterpriseJobSessionContext(sessionContext);
  await deleteEnterpriseJobAddressFromApi(addressId, sessionContext);
}
