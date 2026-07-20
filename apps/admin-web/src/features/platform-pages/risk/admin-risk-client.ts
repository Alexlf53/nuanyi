'use client';

import type {
  RiskAction,
  RiskDispositionConclusion,
  RiskLevel,
  RiskObjectType,
  RiskRecordDto,
  RiskRuleDto,
  RiskScenario,
  RiskStatus,
} from '@nuanyi/shared-kernel';
import { requestAdminJson } from '../shared/admin-api-client';

const RISK_API_BASE_PATH = '/api/v1';

type Pagination = {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

export type RiskEventList = {
  items: RiskRecordDto[];
  pagination: Pagination;
};

export type RiskRuleInput = {
  code?: string;
  name: string;
  objectType: RiskObjectType;
  scenario: RiskScenario;
  level: RiskLevel;
  action?: RiskAction;
};

export type RiskDispositionInput = {
  status: RiskStatus;
  conclusion?: RiskDispositionConclusion;
  action?: RiskAction;
  note?: string;
};

export class AdminRiskApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = 'AdminRiskApiError';
  }
}

function requestRiskJson<T>(path: string, init?: RequestInit, invalidEnvelopeMessage = '风控接口响应格式错误') {
  return requestAdminJson<T>(path, {
    basePath: RISK_API_BASE_PATH,
    init,
    includeAdminSessionHeader: true,
    invalidEnvelopeMessage,
    createError: (message, status) => new AdminRiskApiError(message, status),
  });
}

export async function fetchRiskEvents(page = 1, pageSize = 20): Promise<RiskEventList> {
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
  return requestRiskJson<RiskEventList>(`/admin/risk-events?${params.toString()}`, undefined, '风险事件列表响应格式错误');
}

export function fetchRiskEvent(riskId: string) {
  return requestRiskJson<RiskRecordDto>(`/admin/risk-events/${encodeURIComponent(riskId)}`, undefined, '风险事件详情响应格式错误');
}

export function saveRiskDisposition(riskId: string, input: RiskDispositionInput) {
  return requestRiskJson<RiskRecordDto>(
    `/admin/risk-events/${encodeURIComponent(riskId)}/disposition`,
    { method: 'PATCH', body: JSON.stringify(input) },
    '风险事件处置响应格式错误',
  );
}

export function fetchRiskRules() {
  return requestRiskJson<RiskRuleDto[]>('/admin/risk-rules', undefined, '风险规则列表响应格式错误');
}

export function createRiskRule(input: Required<Pick<RiskRuleInput, 'code'>> & RiskRuleInput) {
  return requestRiskJson<RiskRuleDto>('/admin/risk-rules', { method: 'POST', body: JSON.stringify(input) }, '风险规则创建响应格式错误');
}

export function updateRiskRule(ruleId: string, input: Omit<RiskRuleInput, 'code'>) {
  return requestRiskJson<RiskRuleDto>(
    `/admin/risk-rules/${encodeURIComponent(ruleId)}`,
    { method: 'PUT', body: JSON.stringify(input) },
    '风险规则保存响应格式错误',
  );
}

export function setRiskRuleEnabled(ruleId: string, enabled: boolean) {
  return requestRiskJson<RiskRuleDto>(
    `/admin/risk-rules/${encodeURIComponent(ruleId)}/enabled`,
    { method: 'PATCH', body: JSON.stringify({ enabled }) },
    '风险规则启停响应格式错误',
  );
}

export function getRiskErrorMessage(error: unknown, fallback: string) {
  if (error instanceof AdminRiskApiError) {
    if (error.status === 401) return '登录状态已失效，请重新登录';
    if (error.status === 403) return '你没有风控中心的操作权限';
    return error.message;
  }

  return fallback;
}
