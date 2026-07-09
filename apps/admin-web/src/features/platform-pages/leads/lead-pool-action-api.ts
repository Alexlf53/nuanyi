import { requestJson } from './lead-pool-api-client';
import type {
  ApplicationLeadDto,
  LeadPoolApiAdapter,
  LeadPoolOverrideStatusPayload,
} from './lead-pool-contract';
import { mapApplicationLeadForDisplay } from './lead-pool-mapper';
import { LeadPoolApiError, leadPoolActionEndpoints } from './lead-pool-policy';

type AssignApplicationLeadRequestBody = {
  assignedTo: string;
};

type FollowApplicationLeadRequestBody = {
  contactTarget: 'candidate' | 'enterprise';
  note: string;
  demandTags?: string[];
  nextFollowAt?: string;
};

type CompleteApplicationLeadRequestBody = {
  completionReason: string;
};

type OverrideApplicationStatusRequestBody = {
  applicationStatus: LeadPoolOverrideStatusPayload['applicationStatus'];
  contactTarget: LeadPoolOverrideStatusPayload['contactTarget'];
  note: string;
  interviewStatus?: LeadPoolOverrideStatusPayload['interviewStatus'];
  interviewAt?: string;
  interviewMode?: string;
  interviewLocation?: string;
};

export function buildLeadPoolActionPath(action: keyof typeof leadPoolActionEndpoints, leadId: string) {
  const encodedLeadId = encodeURIComponent(leadId);

  if (action === 'followup') {
    return `/admin/application-leads/${encodedLeadId}/follow-records`;
  }

  if (action === 'complete') {
    return `/admin/application-leads/${encodedLeadId}/complete`;
  }

  if (action === 'overrideStatus') {
    return `/admin/application-leads/${encodedLeadId}/override-status`;
  }

  return `/admin/application-leads/${encodedLeadId}/assign`;
}

function buildPostRequestInit(body: unknown): RequestInit {
  return {
    method: 'POST',
    body: JSON.stringify(body),
  };
}

export const applicationLeadActionsApi = {
  async followup(payload) {
    const body: FollowApplicationLeadRequestBody = {
      contactTarget: payload.contactTarget ?? 'candidate',
      note: payload.note,
      nextFollowAt: payload.nextFollowAt,
    };
    const data = await requestJson<ApplicationLeadDto>(
      buildLeadPoolActionPath('followup', payload.leadId),
      buildPostRequestInit(body),
    );

    return mapApplicationLeadForDisplay(assertApplicationLeadDetail(data));
  },

  async complete(payload) {
    const body: CompleteApplicationLeadRequestBody = {
      completionReason: payload.reason,
    };
    const data = await requestJson<ApplicationLeadDto>(
      buildLeadPoolActionPath('complete', payload.leadId),
      buildPostRequestInit(body),
    );

    return mapApplicationLeadForDisplay(assertApplicationLeadDetail(data));
  },

  async assign(payload) {
    const body: AssignApplicationLeadRequestBody = {
      assignedTo: payload.assignedTo,
    };
    const data = await requestJson<ApplicationLeadDto>(
      buildLeadPoolActionPath('assign', payload.leadId),
      buildPostRequestInit(body),
    );

    return mapApplicationLeadForDisplay(assertApplicationLeadDetail(data));
  },

  async overrideStatus(payload) {
    const body: OverrideApplicationStatusRequestBody = {
      applicationStatus: payload.applicationStatus,
      contactTarget: payload.contactTarget,
      note: payload.note,
      interviewStatus: payload.interviewStatus,
      interviewAt: payload.interviewAt,
      interviewMode: payload.interviewMode,
      interviewLocation: payload.interviewLocation,
    };
    const data = await requestJson<ApplicationLeadDto>(
      buildLeadPoolActionPath('overrideStatus', payload.leadId),
      buildPostRequestInit(body),
    );

    return mapApplicationLeadForDisplay(assertApplicationLeadDetail(data));
  },
} satisfies Pick<LeadPoolApiAdapter, 'followup' | 'complete' | 'assign' | 'overrideStatus'>;

export function assertApplicationLeadDetail(data: ApplicationLeadDto) {
  if (!data.leadId) {
    throw new LeadPoolApiError('接口响应格式错误', 502);
  }

  return data;
}
