'use client';

import { requestAdminJson } from '../shared/admin-api-client';
import { interviewAdminActionEndpoints, interviewAdminApiBasePath, interviewAdminApiEndpoints } from './interview-admin-policy';

export type AdminInterviewApiListItemDto = {
  interviewId: string;
  deliveryId: string;
  candidateName: string;
  candidateSummary: string;
  jobTitle: string;
  companyName: string;
  cityLabel: string;
  handlerName: string;
  sourceLabel: string;
  scheduledAt: string;
  interviewModeLabel: string;
  locationLabel: string;
  contactName: string;
  contactMobile: string;
  status: string;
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
};

export type AdminInterviewApiDetailDto = AdminInterviewApiListItemDto;

export type AdminInterviewFollowupRequestDto = {
  note: string;
};

export type AdminInterviewResultRequestDto = {
  note: string;
};

export type AdminInterviewSetStatusRequestDto = {
  status: string;
  remark?: string;
};

export async function requestAdminInterviewList() {
  return requestAdminJson<AdminInterviewApiListItemDto[]>(interviewAdminApiEndpoints.list, {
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
  return requestAdminJson<AdminInterviewApiDetailDto>(interviewAdminActionEndpoints.markPassed(interviewId), {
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
  return requestAdminJson<AdminInterviewApiDetailDto>(interviewAdminActionEndpoints.markNotPassed(interviewId), {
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
  return requestAdminJson<AdminInterviewApiDetailDto>(interviewAdminActionEndpoints.setStatus(interviewId), {
    basePath: interviewAdminApiBasePath,
    includeAdminSessionHeader: true,
    init: {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    createError: (message, status) => new Error(`${status}:${message}`),
  });
}
