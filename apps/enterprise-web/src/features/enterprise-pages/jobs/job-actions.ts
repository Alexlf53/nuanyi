import type {
  EnterpriseJobBatchPublishRequestDto,
  EnterpriseJobBatchPublishResponseDto,
} from '@nuanyi/shared-kernel';
import type {
  EnterpriseJobAction,
  EnterpriseJobDraftInput,
  EnterpriseJobRecord,
  EnterpriseJobSessionContext,
} from './job-contract';
import type { EnterpriseJobApiRecord } from './job-mapper';
import { fromEnterpriseJobApiRecord, toEnterpriseJobApiDraftInput } from './job-mapper';
import {
  ensureEnterpriseJobSessionContext,
  requestEnterpriseJobApi,
} from './job-api-client';

type EnterpriseJobExecutableAction = Exclude<EnterpriseJobAction, 'view' | 'edit' | 'save_draft'>;

type EnterpriseJobActionRequest = {
  path: string;
  method: 'POST' | 'DELETE';
};

const enterpriseJobActionPathMap: Record<EnterpriseJobExecutableAction, string> = {
  submit_for_review: 'submit',
  publish: 'publish',
  unpublish: 'offline',
  delete: '',
};

export function buildEnterpriseJobDraftSaveRequest(input: EnterpriseJobDraftInput): {
  path: '/enterprise/jobs/drafts';
  method: 'POST';
  body: ReturnType<typeof toEnterpriseJobApiDraftInput>;
} {
  return {
    path: '/enterprise/jobs/drafts',
    method: 'POST',
    body: toEnterpriseJobApiDraftInput(input),
  };
}

export function buildEnterpriseJobActionRequest(
  jobId: string,
  action: EnterpriseJobExecutableAction,
): EnterpriseJobActionRequest {
  if (action === 'delete') {
    return {
      path: `/enterprise/jobs/${jobId}`,
      method: 'DELETE',
    };
  }

  return {
    path: `/enterprise/jobs/${jobId}/${enterpriseJobActionPathMap[action]}`,
    method: 'POST',
  };
}

export function buildEnterpriseJobBatchPublishRequest(jobIds: string[]): {
  path: '/enterprise/jobs/batch-publish';
  method: 'POST';
  body: EnterpriseJobBatchPublishRequestDto;
} {
  return {
    path: '/enterprise/jobs/batch-publish',
    method: 'POST',
    body: { jobIds },
  };
}

export async function saveEnterpriseJobDraftFromApi(
  input: EnterpriseJobDraftInput,
  sessionContext: EnterpriseJobSessionContext,
): Promise<EnterpriseJobRecord> {
  ensureEnterpriseJobSessionContext(sessionContext);
  const request = buildEnterpriseJobDraftSaveRequest(input);
  const record = await requestEnterpriseJobApi<EnterpriseJobApiRecord>(request.path, {
    method: request.method,
    body: JSON.stringify(request.body),
    sessionContext,
  });
  return fromEnterpriseJobApiRecord(record);
}

export async function submitEnterpriseJobForReviewFromApi(
  jobId: string,
  sessionContext: EnterpriseJobSessionContext,
): Promise<EnterpriseJobRecord> {
  return executeEnterpriseJobRecordAction(jobId, 'submit_for_review', sessionContext);
}

export async function publishEnterpriseJobFromApi(
  jobId: string,
  sessionContext: EnterpriseJobSessionContext,
): Promise<EnterpriseJobRecord> {
  return executeEnterpriseJobRecordAction(jobId, 'publish', sessionContext);
}

export async function batchPublishEnterpriseJobsFromApi(
  jobIds: string[],
  sessionContext: EnterpriseJobSessionContext,
): Promise<EnterpriseJobBatchPublishResponseDto> {
  ensureEnterpriseJobSessionContext(sessionContext);
  const request = buildEnterpriseJobBatchPublishRequest(jobIds);

  return requestEnterpriseJobApi<EnterpriseJobBatchPublishResponseDto>(request.path, {
    method: request.method,
    body: JSON.stringify(request.body),
    sessionContext,
  });
}

export async function unpublishEnterpriseJobFromApi(
  jobId: string,
  sessionContext: EnterpriseJobSessionContext,
): Promise<EnterpriseJobRecord> {
  return executeEnterpriseJobRecordAction(jobId, 'unpublish', sessionContext);
}

export async function deleteEnterpriseJobFromApi(
  jobId: string,
  sessionContext: EnterpriseJobSessionContext,
): Promise<void> {
  ensureEnterpriseJobSessionContext(sessionContext);
  const request = buildEnterpriseJobActionRequest(jobId, 'delete');
  await requestEnterpriseJobApi<{ deleted: boolean }>(request.path, {
    method: request.method,
    sessionContext,
  });
}

async function executeEnterpriseJobRecordAction(
  jobId: string,
  action: Exclude<EnterpriseJobExecutableAction, 'delete'>,
  sessionContext: EnterpriseJobSessionContext,
): Promise<EnterpriseJobRecord> {
  ensureEnterpriseJobSessionContext(sessionContext);
  const request = buildEnterpriseJobActionRequest(jobId, action);
  const record = await requestEnterpriseJobApi<EnterpriseJobApiRecord>(request.path, {
    method: request.method,
    sessionContext,
  });
  return fromEnterpriseJobApiRecord(record);
}
