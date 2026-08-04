'use client';

import { requestAdminJson } from '../shared/admin-api-client';
import type { InterviewStatus } from '@nuanyi/shared-kernel';
import { interviewAdminActionEndpoints, interviewAdminApiBasePath, interviewAdminApiEndpoints } from './interview-admin-policy';

export type AdminInterviewApiListItemDto = {
  interviewId: string;
  applicationId?: string;
  deliveryId?: string;
  status: InterviewStatus;
  interviewTime?: string;
  interviewMethod?: string;
  interviewAddress?: string;
  scheduledAt?: string;
  contactMethod?: string;
  addressOrLink?: string;
  contactName?: string;
  contactMobile?: string;
  contactPhone?: string;
  remark?: string;
  createdAt?: string;
  updatedAt?: string;
  statusHistory?: Array<{
    historyId: string;
    fromStatus?: string;
    toStatus: InterviewStatus;
    sourceType: 'candidate' | 'enterprise' | 'platform' | 'system';
    operatorId?: string;
    remark?: string;
    createdAt: string;
  }>;
  job?: {
    jobId: string;
    jobGroupId: string;
    title: string;
  };
  company?: {
    companyId: string;
    companyName: string;
  };
  candidate?: {
    userId: string;
    name?: string;
    mobileMasked?: string;
    mobile?: string;
  };
  candidateName?: string;
  candidateSummary?: string;
  jobTitle?: string;
  companyName?: string;
  cityLabel?: string;
  handlerName?: string;
  sourceLabel?: string;
  scheduledAtLabel?: string;
  interviewModeLabel?: string;
  locationLabel?: string;
  roundLabel?: string;
  latestRemark?: string | null;
  latestFollowupSummary?: string | null;
  auditEvidenceSummary?: string | null;
  deliverySummary?: {
    applicationStatusLabel: string;
    leadStatusLabel: string;
    submittedAtLabel: string;
  };
  candidateMaterialSummary?: {
    resumeSnapshotLabel: string;
    attachmentResumeLabel: string;
    disabilityCertificationLabel: string;
  };
  accessibilitySummary?: {
    needs: string[];
    supportNote: string;
  };
  timeline?: Array<{
    time: string;
    title: string;
    summary: string;
  }>;
  followRecords?: Array<{
    followId: string;
    note: string;
    operatorId: string;
    createdAt: string;
  }>;
};

export type AdminInterviewApiDetailDto = AdminInterviewApiListItemDto;

export type AdminInterviewListPageDto = {
  items: AdminInterviewApiListItemDto[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
};

export type AdminInterviewListQuery = {
  keyword?: string;
  status?: InterviewStatus | 'all';
  page: number;
  pageSize: number;
};

export type AdminInterviewActionResultDto = {
  interview: AdminInterviewApiDetailDto;
};

export type AdminInterviewFollowupRequestDto = {
  note: string;
};

export type AdminInterviewResultRequestDto = {
  remark: string;
};

export type AdminInterviewSetStatusRequestDto = {
  status: InterviewStatus;
  remark?: string;
};

export class AdminInterviewApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'AdminInterviewApiError';
  }
}

function requestInterviewJson<T>(path: string, init?: RequestInit) {
  return requestAdminJson<T>(path, {
    basePath: interviewAdminApiBasePath,
    requireAdminBearer: true,
    init,
    createError: (message, status) => new AdminInterviewApiError(message, status),
  });
}

export async function requestAdminInterviewList(query: AdminInterviewListQuery) {
  const params = new URLSearchParams();
  if (query.keyword?.trim()) {
    params.set('keyword', query.keyword.trim());
  }
  if (query.status && query.status !== 'all') {
    params.set('status', query.status);
  }
  params.set('page', String(query.page));
  params.set('pageSize', String(query.pageSize));
  const queryString = params.toString();
  const path = queryString ? `${interviewAdminApiEndpoints.list}?${queryString}` : interviewAdminApiEndpoints.list;
  return requestInterviewJson<AdminInterviewListPageDto>(path);
}

export async function requestAdminInterviewDetail(interviewId: string) {
  return requestInterviewJson<AdminInterviewApiDetailDto>(interviewAdminApiEndpoints.detail(interviewId));
}

export async function requestAdminInterviewFollowup(interviewId: string, payload: AdminInterviewFollowupRequestDto) {
  return requestInterviewJson<AdminInterviewApiDetailDto>(interviewAdminActionEndpoints.followup(interviewId), {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function requestAdminInterviewPassed(interviewId: string, payload: AdminInterviewResultRequestDto) {
  return requestInterviewJson<AdminInterviewActionResultDto>(interviewAdminActionEndpoints.markPassed(interviewId), {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function requestAdminInterviewNotPassed(interviewId: string, payload: AdminInterviewResultRequestDto) {
  return requestInterviewJson<AdminInterviewActionResultDto>(interviewAdminActionEndpoints.markNotPassed(interviewId), {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function requestAdminInterviewSetStatus(interviewId: string, payload: AdminInterviewSetStatusRequestDto) {
  return requestInterviewJson<AdminInterviewActionResultDto>(interviewAdminActionEndpoints.setStatus(interviewId), {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
