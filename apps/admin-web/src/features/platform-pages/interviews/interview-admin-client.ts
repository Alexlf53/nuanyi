'use client';

import { requestAdminJson } from '../shared/admin-api-client';
import { interviewAdminActionEndpoints, interviewAdminApiBasePath, interviewAdminApiEndpoints } from './interview-admin-policy';

export type AdminInterviewApiListItemDto = {
  interviewId: string;
  applicationId?: string;
  deliveryId?: string;
  status: string;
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
    toStatus: string;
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
  status: string;
  remark?: string;
};

export async function requestAdminInterviewList() {
  return requestAdminJson<AdminInterviewListPageDto>(interviewAdminApiEndpoints.list, {
    basePath: interviewAdminApiBasePath,
    includeAdminSessionHeader: true,
    createError: (message, status) => new Error(`${status}:${message}`),
  });
}

export async function requestAdminInterviewDetail(interviewId: string) {
  return requestAdminJson<AdminInterviewApiDetailDto>(interviewAdminApiEndpoints.detail(interviewId), {
    basePath: interviewAdminApiBasePath,
    includeAdminSessionHeader: true,
    createError: (message, status) => new Error(`${status}:${message}`),
  });
}

export async function requestAdminInterviewFollowup(interviewId: string, payload: AdminInterviewFollowupRequestDto) {
  return requestAdminJson<AdminInterviewApiDetailDto>(interviewAdminActionEndpoints.followup(interviewId), {
    basePath: interviewAdminApiBasePath,
    includeAdminSessionHeader: true,
    init: {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    createError: (message, status) => new Error(`${status}:${message}`),
  });
}

export async function requestAdminInterviewPassed(interviewId: string, payload: AdminInterviewResultRequestDto) {
  return requestAdminJson<AdminInterviewActionResultDto>(interviewAdminActionEndpoints.markPassed(interviewId), {
    basePath: interviewAdminApiBasePath,
    includeAdminSessionHeader: true,
    init: {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    createError: (message, status) => new Error(`${status}:${message}`),
  });
}

export async function requestAdminInterviewNotPassed(interviewId: string, payload: AdminInterviewResultRequestDto) {
  return requestAdminJson<AdminInterviewActionResultDto>(interviewAdminActionEndpoints.markNotPassed(interviewId), {
    basePath: interviewAdminApiBasePath,
    includeAdminSessionHeader: true,
    init: {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    createError: (message, status) => new Error(`${status}:${message}`),
  });
}

export async function requestAdminInterviewSetStatus(interviewId: string, payload: AdminInterviewSetStatusRequestDto) {
  return requestAdminJson<AdminInterviewActionResultDto>(interviewAdminActionEndpoints.setStatus(interviewId), {
    basePath: interviewAdminApiBasePath,
    includeAdminSessionHeader: true,
    init: {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    createError: (message, status) => new Error(`${status}:${message}`),
  });
}
