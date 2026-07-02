import { requestJson } from './lead-pool-api-client';
import type {
  ApplicationLeadDto,
  LeadPoolApiAdapter,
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

export function buildLeadPoolActionPath(action: keyof typeof leadPoolActionEndpoints, leadId: string) {
  const encodedLeadId = encodeURIComponent(leadId);

  if (action === 'followup') {
    return `/admin/application-leads/${encodedLeadId}/follow-records`;
  }

  if (action === 'complete') {
    return `/admin/application-leads/${encodedLeadId}/complete`;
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
} satisfies Pick<LeadPoolApiAdapter, 'followup' | 'complete' | 'assign'>;

export function assertApplicationLeadDetail(data: ApplicationLeadDto) {
  if (!data.leadId) {
    throw new LeadPoolApiError('接口响应格式错误', 502);
  }

  return data;
}
