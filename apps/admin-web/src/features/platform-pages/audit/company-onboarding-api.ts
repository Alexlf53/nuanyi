'use client';

import { AuditStatus } from '@nuanyi/shared-kernel';
import type {
  AccessibilityTag,
  CompanyIndustry,
  CompanyNature,
  CompanyOnboardingAuditPolicy,
  CompanyOnboardingReviewRow,
  CompanyOnboardingTabKey,
} from './audit.model';
import {
  accessibilityTagValues,
  companyIndustryValues,
  companyNatureValues,
  getCompanyOnboardingAuditPolicySummary,
  resolveCompanyOnboardingAuditPolicy,
} from './audit.model';

type AuditType = 'company_onboarding';

export type CompanyOnboardingAuditStatus =
  | AuditStatus.PlatformPending
  | AuditStatus.RiskReview
  | AuditStatus.Approved
  | AuditStatus.Rejected;

type CompanyOnboardingAuditTaskDto = {
  auditTaskId: string;
  auditType: AuditType;
  companyId: string;
  companyName: string;
  companyShortName: string;
  unifiedSocialCreditCode: string;
  recruitmentContactName: string;
  recruitmentContactMobile: string;
  landlinePhone?: string;
  status: string;
  authStatus?: string;
  submittedAt: string;
  industry?: string;
  companyNature?: string;
  logoFile?: FileAssetDto;
  reviewedAt?: string;
  updatedAt?: string;
  reviewerId?: string;
  auditPolicy?: Partial<CompanyOnboardingAuditPolicy>;
  enableThirdPartyVerification?: boolean;
  enablePlatformAudit?: boolean;
  thirdPartyVerificationResult?: string;
  riskResult?: string;
  rejectReason?: string;
};

type FileAssetDto = {
  fileId: string;
  fileName: string;
  fileUrl: string;
  mimeType?: string;
};

type CompanyOnboardingCompanyDto = {
  companyId: string;
  companyName: string;
  companyShortName: string;
  unifiedSocialCreditCode: string;
  legalPersonName: string;
  companyNature: string;
  industry: string;
  registeredAddress: string;
  accessibilityTags: string[];
  recruitmentContactName: string;
  recruitmentContactMobile: string;
  landlinePhone?: string;
  wechatId?: string;
  contactEmail?: string;
  logoFile?: FileAssetDto;
  businessLicenseFile?: FileAssetDto;
};

type CompanyOnboardingAuditTaskDetailDto = CompanyOnboardingAuditTaskDto & {
  company: CompanyOnboardingCompanyDto;
};

type PageResponseDto<TItem> = {
  items: TItem[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages?: number;
  };
};

type ReviewCompanyOnboardingResult = 'approved' | 'rejected';

type ReviewCompanyOnboardingRequestDto = {
  result: ReviewCompanyOnboardingResult;
  rejectReason?: string;
};

type ApiErrorBody = {
  success?: false;
  message?: string | string[];
  error?: string;
  statusCode?: number;
};

type ApiResponseEnvelope<T> = {
  success: true;
  data: T;
};

export const ADMIN_SESSION_ACCOUNT_HEADER = 'x-admin-session-account-id';
const DEMO_ADMIN_SESSION_ACCOUNT_ID = 'platform-auditor-demo';

// 当前 worktree 的 shared-kernel 尚未带入主线 CompanyOnboardingAuditTaskDto 导出；
// 本地镜像字段严格按 docs/lead/company-onboarding-review-flow.md，主线合并后应替换为公共类型导入。
export const companyOnboardingApiEndpoints = {
  list: 'GET /api/v1/admin/audit-tasks?type=company_onboarding',
  detail: 'GET /api/v1/admin/audit-tasks/:auditTaskId',
  review: 'POST /api/v1/admin/audit-tasks/:auditTaskId/reviews',
  logs: 'GET /api/v1/admin/audit-tasks/:auditTaskId/logs',
} as const;

export type CompanyOnboardingListQuery = {
  tab: CompanyOnboardingTabKey;
  keyword?: string;
  submittedDateRange?: [string, string] | null;
};

export type CompanyOnboardingListItem = Pick<
  CompanyOnboardingReviewRow,
  | 'key'
  | 'companyName'
  | 'companyShortName'
  | 'creditCode'
  | 'recruitmentContactName'
  | 'recruitmentContactMobile'
  | 'submittedAt'
  | 'submittedDate'
  | 'status'
>;

export type CompanyOnboardingDetail = CompanyOnboardingReviewRow;

export type CompanyOnboardingApprovePayload = {
  reviewId: string;
};

export type CompanyOnboardingRejectPayload = {
  reviewId: string;
  reason: string;
};

export type CompanyOnboardingMutationResult = {
  reviewId: string;
  status: CompanyOnboardingAuditStatus;
  rejectReason?: string;
};

export type CompanyOnboardingAuditLogItem = {
  operation: '企业提交审核' | '平台审核通过' | '平台审核驳回' | string;
  time: string;
  // 日志备注/驳回原因按产品统一规则展示为 100 字以内，真实截断与校验以后端 DTO 为准。
  remark: string;
};

export type CompanyOnboardingAuditLogProfile = {
  adminMobile: string;
  unifiedSocialCreditCode: string;
  companyName: string;
};

export type CompanyOnboardingAuditLogDetail = {
  auditTaskId: string;
  profile: CompanyOnboardingAuditLogProfile;
  logs: CompanyOnboardingAuditLogItem[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };
};

type CompanyOnboardingAuditLogProfileDto = Partial<CompanyOnboardingAuditLogProfile>;

type CompanyOnboardingAuditLogItemDto = {
  operation?: string;
  time?: string;
  remark?: string | null;
};

type CompanyOnboardingAuditLogDetailDto = {
  auditTaskId?: string;
  profile?: CompanyOnboardingAuditLogProfileDto;
  adminMobile?: string;
  unifiedSocialCreditCode?: string;
  companyName?: string;
  logs?: CompanyOnboardingAuditLogItemDto[];
  pagination?: Partial<PageResponseDto<CompanyOnboardingAuditLogItemDto>['pagination']>;
};

export type CompanyOnboardingApiAdapter = {
  list(query: CompanyOnboardingListQuery): Promise<CompanyOnboardingDetail[]>;
  detail(reviewId: string): Promise<CompanyOnboardingDetail>;
  approve(payload: CompanyOnboardingApprovePayload): Promise<CompanyOnboardingMutationResult>;
  reject(payload: CompanyOnboardingRejectPayload): Promise<CompanyOnboardingMutationResult>;
  // 当前态列表应由后端按“企业管理员手机号 + 统一社会信用代码 + 企业全称”去重并按最近更新时间倒序；
  // 日志只消费真实 logs 接口，前端不在本地拼历史审核记录。
  logDetail(reviewId: string, query?: { page?: number; pageSize?: number }): Promise<CompanyOnboardingAuditLogDetail>;
};

export class CompanyOnboardingApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'CompanyOnboardingApiError';
  }
}

export function getSafeCompanyOnboardingAuditErrorMessage(
  error: unknown,
  fallbackMessage: string,
) {
  if (error instanceof CompanyOnboardingApiError) {
    if (error.status === 401) {
      return '请重新登录';
    }
    if (error.status === 403) {
      return '暂无权限查看审核任务，请联系管理员';
    }
    if (error.status === 409) {
      return '状态已变化';
    }

    return fallbackMessage;
  }

  return fallbackMessage;
}

function getApiBaseUrl() {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, '') ?? '';

  if (baseUrl.endsWith('/api/v1')) {
    return baseUrl.slice(0, -3);
  }

  return baseUrl;
}

function buildApiUrl(path: string) {
  return `${getApiBaseUrl()}${path}`;
}

function getAdminSessionAccountId() {
  return process.env.NEXT_PUBLIC_ADMIN_SESSION_ACCOUNT_ID ?? DEMO_ADMIN_SESSION_ACCOUNT_ID;
}

async function readErrorMessage(response: Response) {
  try {
    const body = (await response.json()) as ApiErrorBody;
    if (Array.isArray(body.message)) {
      return body.message.join('；');
    }
    return body.message ?? body.error ?? `请求失败（${response.status}）`;
  } catch {
    return `请求失败（${response.status}）`;
  }
}

function isApiResponseEnvelope<T>(value: unknown): value is ApiResponseEnvelope<T> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'success' in value &&
    'data' in value &&
    (value as { success?: unknown }).success === true
  );
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(buildApiUrl(path), {
    ...init,
    headers: {
      ...(init?.body ? { 'content-type': 'application/json' } : {}),
      ...init?.headers,
    },
  });

  if (!response.ok) {
    throw new CompanyOnboardingApiError(await readErrorMessage(response), response.status);
  }

  const body = (await response.json()) as unknown;
  if (!isApiResponseEnvelope<T>(body)) {
    throw new CompanyOnboardingApiError('接口响应格式错误：缺少 success/data 包裹', 502);
  }

  return body.data;
}

function getSupportedAccessibilityTags(values?: string[]): AccessibilityTag[] {
  if (!values) {
    return [];
  }

  return values.filter((value): value is AccessibilityTag =>
    accessibilityTagValues.some((item) => item === value),
  );
}

function getCompanyIndustry(value: string): CompanyIndustry {
  return companyIndustryValues.find((item) => item === value) ?? '其他';
}

function getCompanyNature(value: string): CompanyNature {
  return companyNatureValues.find((item) => item === value) ?? '其他';
}

function padDatePart(value: number) {
  return String(value).padStart(2, '0');
}

function formatBusinessDateTime(value?: string) {
  if (!value) {
    return '-';
  }

  const date = new Date(value);
  if (!Number.isNaN(date.getTime())) {
    return [
      date.getFullYear(),
      padDatePart(date.getMonth() + 1),
      padDatePart(date.getDate()),
    ].join('-') + ` ${[
      padDatePart(date.getHours()),
      padDatePart(date.getMinutes()),
      padDatePart(date.getSeconds()),
    ].join(':')}`;
  }

  const normalized = value.replace('T', ' ').replace(/\.\d{3}Z$/, '').replace(/Z$/, '');
  const matched = normalized.match(/^(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2})(?::(\d{2}))?/);
  if (matched) {
    return `${matched[1]} ${matched[2]}:${matched[3] ?? '00'}`;
  }

  return value;
}

function getSubmittedDate(submittedAt: string) {
  return formatBusinessDateTime(submittedAt).slice(0, 10);
}

function getFileName(file: FileAssetDto | undefined, fallback: string) {
  return file?.fileName ?? fallback;
}

function getFileUrl(file: FileAssetDto | undefined) {
  return file?.fileUrl ?? '';
}

function getAuditStatus(
  task: CompanyOnboardingAuditTaskDto,
  policy: CompanyOnboardingAuditPolicy,
): CompanyOnboardingAuditStatus {
  const value = task.status || task.authStatus;

  if (
    value === AuditStatus.PlatformPending ||
    value === AuditStatus.RiskReview ||
    value === AuditStatus.Approved ||
    value === AuditStatus.Rejected
  ) {
    return value;
  }

  if (!policy.enablePlatformAudit) {
    return AuditStatus.Approved;
  }

  return AuditStatus.PlatformPending;
}

function getAuditPolicy(task: CompanyOnboardingAuditTaskDto): CompanyOnboardingAuditPolicy {
  return resolveCompanyOnboardingAuditPolicy({
    ...task.auditPolicy,
    enableThirdPartyVerification:
      task.enableThirdPartyVerification ?? task.auditPolicy?.enableThirdPartyVerification,
    enablePlatformAudit: task.enablePlatformAudit ?? task.auditPolicy?.enablePlatformAudit,
  });
}

function getThirdPartyResult(task: CompanyOnboardingAuditTaskDto, policy: CompanyOnboardingAuditPolicy) {
  if (!policy.enableThirdPartyVerification) {
    return 'P0 未启用第三方认证';
  }

  return task.thirdPartyVerificationResult ?? '第三方认证结果待 API 字段补充';
}

function getRiskResult(task: CompanyOnboardingAuditTaskDto) {
  return task.riskResult ?? 'P0 企业入驻不进入风控复核';
}

function toCompanyOnboardingRow(task: CompanyOnboardingAuditTaskDto): CompanyOnboardingReviewRow {
  const fallback = '详情中查看';
  const auditPolicy = getAuditPolicy(task);

  return {
    key: task.auditTaskId,
    companyName: task.companyName,
    companyShortName: task.companyShortName,
    creditCode: task.unifiedSocialCreditCode,
    logoFileName: getFileName(task.logoFile, '未上传企业 Logo'),
    logoUrl: getFileUrl(task.logoFile),
    industry: task.industry ? getCompanyIndustry(task.industry) : '其他',
    companyNature: task.companyNature ? getCompanyNature(task.companyNature) : '其他',
    registeredAddress: fallback,
    accessibilityTags: getSupportedAccessibilityTags(),
    recruitmentContactName: task.recruitmentContactName,
    recruitmentContactMobile: task.recruitmentContactMobile,
    landlinePhone: task.landlinePhone ?? '未填写',
    wechatId: fallback,
    contactEmail: fallback,
    submittedAt: formatBusinessDateTime(task.submittedAt),
    submittedDate: getSubmittedDate(task.submittedAt),
    status: getAuditStatus(task, auditPolicy),
    legalPerson: fallback,
    businessLicenseFileName: fallback,
    businessLicenseFileUrl: '',
    auditPolicy,
    auditPolicySummary: getCompanyOnboardingAuditPolicySummary(auditPolicy),
    thirdPartyResult: getThirdPartyResult(task, auditPolicy),
    riskResult: getRiskResult(task),
    rejectReason: task.rejectReason,
  };
}

function toCompanyOnboardingDetail(task: CompanyOnboardingAuditTaskDetailDto): CompanyOnboardingReviewRow {
  const { company } = task;
  const auditPolicy = getAuditPolicy(task);

  return {
    key: task.auditTaskId,
    companyName: company.companyName,
    companyShortName: company.companyShortName,
    creditCode: company.unifiedSocialCreditCode,
    logoFileName: getFileName(company.logoFile, '未上传企业 Logo'),
    logoUrl: getFileUrl(company.logoFile),
    industry: getCompanyIndustry(company.industry),
    companyNature: getCompanyNature(company.companyNature),
    registeredAddress: company.registeredAddress,
    accessibilityTags: getSupportedAccessibilityTags(company.accessibilityTags),
    recruitmentContactName: company.recruitmentContactName,
    recruitmentContactMobile: company.recruitmentContactMobile,
    landlinePhone: company.landlinePhone ?? '未填写',
    wechatId: company.wechatId ?? '未填写',
    contactEmail: company.contactEmail ?? '未填写',
    submittedAt: formatBusinessDateTime(task.submittedAt),
    submittedDate: getSubmittedDate(task.submittedAt),
    status: getAuditStatus(task, auditPolicy),
    legalPerson: company.legalPersonName,
    businessLicenseFileName: getFileName(company.businessLicenseFile, '未上传营业执照'),
    businessLicenseFileUrl: getFileUrl(company.businessLicenseFile),
    auditPolicy,
    auditPolicySummary: getCompanyOnboardingAuditPolicySummary(auditPolicy),
    thirdPartyResult: getThirdPartyResult(task, auditPolicy),
    riskResult: getRiskResult(task),
    rejectReason: task.rejectReason,
  };
}

function toMutationResult(task: CompanyOnboardingAuditTaskDto): CompanyOnboardingMutationResult {
  return {
    reviewId: task.auditTaskId,
    status: getAuditStatus(task, getAuditPolicy(task)),
    rejectReason: task.rejectReason,
  };
}

function truncateRemark(value?: string | null) {
  if (!value) {
    return '-';
  }

  return value.length > 100 ? value.slice(0, 100) : value;
}

function toCompanyOnboardingAuditLogDetail(
  reviewId: string,
  detail: CompanyOnboardingAuditLogDetailDto,
  query: { page: number; pageSize: number },
): CompanyOnboardingAuditLogDetail {
  if (!Array.isArray(detail.logs)) {
    throw new CompanyOnboardingApiError('日志接口响应格式错误：缺少 logs 列表', 502);
  }

  const profile = detail.profile ?? {};

  return {
    auditTaskId: detail.auditTaskId ?? reviewId,
    profile: {
      adminMobile: profile.adminMobile ?? detail.adminMobile ?? '-',
      unifiedSocialCreditCode:
        profile.unifiedSocialCreditCode ?? detail.unifiedSocialCreditCode ?? '-',
      companyName: profile.companyName ?? detail.companyName ?? '-',
    },
    logs: detail.logs.map((log) => ({
      operation: log.operation ?? '-',
      time: formatBusinessDateTime(log.time),
      remark: truncateRemark(log.remark),
    })),
    pagination: {
      page: detail.pagination?.page ?? query.page,
      pageSize: detail.pagination?.pageSize ?? query.pageSize,
      total: detail.pagination?.total ?? detail.logs.length,
    },
  };
}

function buildReviewRequestInit(payload: ReviewCompanyOnboardingRequestDto): RequestInit {
  // 审核人身份只通过统一 header 交给 API/session 边界解析；页面不参与 reviewer 来源判断，
  // 后续真实登录接入时只替换 getAdminSessionAccountId，不把 reviewerId 写回 body。
  return {
    method: 'POST',
    headers: {
      [ADMIN_SESSION_ACCOUNT_HEADER]: getAdminSessionAccountId(),
    },
    body: JSON.stringify(payload),
  };
}

export const companyOnboardingApi: CompanyOnboardingApiAdapter = {
  async list() {
    const page = await requestJson<PageResponseDto<CompanyOnboardingAuditTaskDto>>(
      '/api/v1/admin/audit-tasks?type=company_onboarding',
    );

    return page.items.map(toCompanyOnboardingRow);
  },

  async detail(reviewId) {
    const task = await requestJson<CompanyOnboardingAuditTaskDetailDto>(
      `/api/v1/admin/audit-tasks/${encodeURIComponent(reviewId)}`,
    );

    return toCompanyOnboardingDetail(task);
  },

  async approve(payload) {
    const task = await requestJson<CompanyOnboardingAuditTaskDto>(
      `/api/v1/admin/audit-tasks/${encodeURIComponent(payload.reviewId)}/reviews`,
      buildReviewRequestInit({ result: 'approved' }),
    );

    return toMutationResult(task);
  },

  async reject(payload) {
    const task = await requestJson<CompanyOnboardingAuditTaskDto>(
      `/api/v1/admin/audit-tasks/${encodeURIComponent(payload.reviewId)}/reviews`,
      buildReviewRequestInit({
        result: 'rejected',
        rejectReason: payload.reason,
      }),
    );

    return toMutationResult(task);
  },

  async logDetail(reviewId, query = {}) {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 10;
    const detail = await requestJson<CompanyOnboardingAuditLogDetailDto>(
      `/api/v1/admin/audit-tasks/${encodeURIComponent(reviewId)}/logs?page=${page}&pageSize=${pageSize}`,
    );

    return toCompanyOnboardingAuditLogDetail(reviewId, detail, { page, pageSize });
  },
};
