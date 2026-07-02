'use client';

import {
  ApplicationStatus,
  DeliveryLeadStatus,
  InterviewStatus,
  applicationStatusMeta,
  interviewStatusMeta,
} from '@nuanyi/shared-kernel';
import type { AdminStatusBadgeMeta } from '../shared/admin-status-badge';

export type LeadPoolStatus = 'pending_assignment' | 'pending_follow' | 'following' | 'completed';

export type DeliveryStatus = ApplicationStatus;

export type LeadPoolInterviewStatus = InterviewStatus;

export type LeadPoolSource =
  | 'candidate_apply'
  | 'enterprise_invite'
  | 'miniapp_delivery'
  | 'platform_record'
  | 'operation_recommend';

export type LeadPoolRow = {
  key: string;
  leadId: string;
  candidateName: string;
  maskedMobile: string;
  jobTitle: string;
  companyName: string;
  city: string;
  leadStatus: LeadPoolStatus;
  applicationStatus: DeliveryStatus;
  interviewStatus?: LeadPoolInterviewStatus;
  source: LeadPoolSource;
  appliedAt: string;
  updatedAt: string;
  statusEnteredAt: string;
  statusDurationHours: number;
  statusDurationLabel: string;
  isResumeSlaOverdue: boolean;
  currentStaff: string;
  completionReason?: string;
};

export type LeadPoolDetail = LeadPoolRow & {
  resumeSummary: {
    education: string;
    experience: string;
    expectedCity: string;
    expectedRole: string;
    accessibilityNeeds: string[];
    completeness: string;
    attachmentResume: string;
  };
  deliveryRecord: Array<{
    time: string;
    status: string;
    source: string;
    remark: string;
  }>;
  jobInfo: {
    salary: string;
    address: string;
    accessibilityTags: string[];
  };
  followRecords: Array<{
    time: string;
    operator: string;
    target: string;
    result: string;
    remark: string;
  }>;
  operationLogs: Array<{
    time: string;
    operator: string;
    action: string;
    remark: string;
  }>;
};

export type LeadPoolListQuery = {
  keyword?: string;
  companyName?: string;
  jobTitle?: string;
  leadStatus?: LeadPoolStatus | 'all';
  city?: string;
  dateRange?: [string, string] | null;
  page?: number;
  pageSize?: number;
};

export type LeadPoolFollowupPayload = {
  leadId: string;
  note: string;
  contactTarget?: 'candidate' | 'enterprise';
  nextFollowAt?: string;
};

export type LeadPoolCompletePayload = {
  leadId: string;
  reason: LeadPoolCompletionReason;
  note?: string;
};

export type LeadPoolAssignPayload = {
  leadId: string;
  assignedTo: string;
};

export type LeadPoolApiAdapter = {
  list(query?: LeadPoolListQuery): Promise<LeadPoolRow[]>;
  detail(leadId: string): Promise<LeadPoolDetail>;
  followup(payload: LeadPoolFollowupPayload): Promise<LeadPoolDetail>;
  complete(payload: LeadPoolCompletePayload): Promise<LeadPoolDetail>;
  assign(payload: LeadPoolAssignPayload): Promise<LeadPoolDetail>;
};

type ApiResponseEnvelope<T> = {
  success: true;
  data: T;
};

type ApiErrorBody = {
  success?: false;
  message?: string | string[];
  error?: string;
  statusCode?: number;
};

type PageResponseDto<TItem> = {
  items: TItem[];
  pagination?: {
    page?: number;
    pageSize?: number;
    total?: number;
    totalItems?: number;
    totalPages?: number;
  };
};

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

export type ApplicationLeadDto = {
  leadId: string;
  applicationId?: string;
  userId?: string;
  companyId?: string;
  jobId?: string;
  candidateName?: string;
  candidate?: {
    name?: string;
    mobile?: string;
    maskedMobile?: string;
    mobileMasked?: string;
    education?: string;
    experience?: string;
    expectedCity?: string;
    expectedRole?: string;
    accessibilityNeeds?: string[];
    resumeCompleteness?: number | string;
  };
  mobile?: string;
  maskedMobile?: string;
  mobileMasked?: string;
  phone?: string;
  idCardNumber?: string;
  disabilityCertificateNumber?: string;
  privateAttachmentUrl?: string;
  attachmentResumeUrl?: string;
  jobTitle?: string;
  job?: {
    title?: string;
    salary?: string;
    address?: string;
    accessibilityTags?: string[];
  };
  companyName?: string;
  company?: {
    name?: string;
    companyName?: string;
  };
  city?: string;
  leadStatus?: string;
  deliveryStatus?: string;
  applicationStatus?: string;
  interviewStatus?: string;
  source?: string;
  appliedAt?: string;
  createdAt?: string;
  updatedAt?: string;
  latestUpdatedAt?: string;
  statusEnteredAt?: string;
  statusStartedAt?: string;
  statusDurationHours?: number;
  statusDurationDays?: number;
  statusDurationLabel?: string;
  currentStaff?: string;
  assignedTo?: string;
  assignedStaffName?: string;
  completionReason?: string;
  resumeSummary?: Partial<LeadPoolDetail['resumeSummary']>;
  deliveryRecord?: LeadPoolDetail['deliveryRecord'];
  deliveryRecords?: LeadPoolDetail['deliveryRecord'];
  followRecords?: LeadPoolDetail['followRecords'];
  followUpRecords?: LeadPoolDetail['followRecords'];
  operationLogs?: LeadPoolDetail['operationLogs'];
};

export const leadPoolWorkflowStatuses = [
  'pending_assignment',
  'pending_follow',
  'following',
  'completed',
] as const satisfies readonly LeadPoolStatus[];

export const leadStatusBadgeMetaMap: Record<LeadPoolStatus, AdminStatusBadgeMeta> = {
  pending_assignment: {
    label: '待分配',
    tone: 'info',
    description: 'MVP 投递线索池主状态：新线索等待平台分配客服。',
  },
  pending_follow: {
    label: '待跟进',
    tone: 'warning',
    description: 'MVP 投递线索池主状态：线索已分配，等待客服跟进。',
  },
  following: {
    label: '跟进中',
    tone: 'info',
    description: 'MVP 投递线索池主状态：客服已录入跟进内容，可继续追加跟进。',
  },
  completed: {
    label: '已完单',
    tone: 'success',
    description: 'MVP 投递线索池主状态：线索已完单，完单原因单独存储。',
  },
};

export const leadStatusLabelMap: Record<LeadPoolStatus, string> = {
  pending_assignment: String(leadStatusBadgeMetaMap.pending_assignment.label),
  pending_follow: String(leadStatusBadgeMetaMap.pending_follow.label),
  following: String(leadStatusBadgeMetaMap.following.label),
  completed: String(leadStatusBadgeMetaMap.completed.label),
};

export const deliveryStatusLabelMap: Record<DeliveryStatus, string> = Object.fromEntries(
  Object.values(ApplicationStatus).map((status) => [status, applicationStatusMeta[status].label]),
) as Record<DeliveryStatus, string>;

export const interviewStatusLabelMap: Record<LeadPoolInterviewStatus, string> = Object.fromEntries(
  Object.values(InterviewStatus).map((status) => [status, interviewStatusMeta[status].label]),
) as Record<LeadPoolInterviewStatus, string>;

export const leadSourceLabelMap: Record<LeadPoolSource, string> = {
  candidate_apply: '求职者投递',
  enterprise_invite: '企业邀约',
  miniapp_delivery: '小程序投递',
  platform_record: '平台代录',
  operation_recommend: '运营推荐',
};

export type LeadPoolActionKey = 'assign' | 'reassign' | 'followup' | 'complete' | 'view';

export const leadPoolActionMatrix: Record<LeadPoolStatus, readonly LeadPoolActionKey[]> = {
  pending_assignment: ['assign', 'view'],
  pending_follow: ['reassign', 'followup', 'view'],
  following: ['followup', 'complete', 'view'],
  completed: ['view'],
};

export type LeadPoolCompletionReason = 'candidate_not_interested' | 'company_not_match' | 'position_closed' | 'other';

export const leadPoolCompletionReasonLabelMap: Record<LeadPoolCompletionReason, string> = {
  candidate_not_interested: '求职者暂不考虑',
  company_not_match: '企业反馈不匹配',
  position_closed: '职位已关闭',
  other: '其他原因',
};

export const LEAD_POOL_API_SOURCE =
  process.env.NEXT_PUBLIC_LEAD_POOL_API_SOURCE === 'mock' ? 'mock' : 'api';
export const LEAD_POOL_SEARCH_TRIGGER = 'submit' as const;
export const LEAD_POOL_TABLE_SCROLL_X = 1760;
export const leadPoolApiEndpoints = {
  list: 'GET /admin/application-leads',
  detail: 'GET /admin/application-leads/:leadId',
} as const;
export const leadPoolActionEndpoints = {
  followup: 'POST /api/v1/admin/application-leads/:leadId/follow-records',
  complete: 'POST /api/v1/admin/application-leads/:leadId/complete',
  assign: 'POST /api/v1/admin/application-leads/:leadId/assign',
} as const;
export const followupActionUnavailableMessage = '暂未接入';
export const leadPoolApiQueryKeys = [
  'keyword',
  'candidateNameOrMobile',
  'companyName',
  'jobTitle',
  'status',
  'city',
  'submittedFrom',
  'submittedTo',
  'page',
  'pageSize',
] as const;
export const leadPoolForbiddenApiQueryKeys = [
  'leadStatus',
  'appliedStartDate',
  'appliedEndDate',
] as const;
export const LEAD_POOL_DEFAULT_API_SOURCE = 'api' as const;
export const LEAD_POOL_API_BASE_PATH = '/api/v1';
export const ADMIN_SESSION_ACCOUNT_HEADER = 'x-admin-session-account-id';

const DEMO_ADMIN_SESSION_ACCOUNT_ID = 'platform-auditor-demo';

export class LeadPoolApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'LeadPoolApiError';
  }
}

export function getSafeLeadPoolActionErrorMessage(error: unknown) {
  if (error instanceof LeadPoolApiError && error.status === 401) {
    return '请重新登录';
  }

  return '操作失败，请稍后重试';
}

export function getSafeLeadPoolReadErrorMessage(error: unknown, fallback = '线索加载失败，请稍后重试') {
  if (error instanceof LeadPoolApiError && error.status === 401) {
    return '请重新登录';
  }

  return fallback;
}

const mockLeadDetails: LeadPoolDetail[] = [
  {
    key: 'lead-1001',
    leadId: 'lead-1001',
    candidateName: '王明',
    maskedMobile: '138****2468',
    jobTitle: '行政文员',
    companyName: '上海云舟科技有限公司',
    city: '上海市',
    leadStatus: 'pending_assignment',
    applicationStatus: ApplicationStatus.Submitted,
    source: 'miniapp_delivery',
    appliedAt: '2026-07-01 09:18:00',
    updatedAt: '2026-07-01 09:42:00',
    statusEnteredAt: '2026-07-01 09:42:00',
    statusDurationHours: 0.3,
    statusDurationLabel: '18 分钟',
    isResumeSlaOverdue: false,
    currentStaff: '待分配',
    resumeSummary: {
      education: '大专 / 行政管理',
      experience: '3 年行政与前台支持经验',
      expectedCity: '上海市',
      expectedRole: '行政文员、资料整理',
      accessibilityNeeds: ['无障碍办公', '弹性沟通'],
      completeness: '92%',
      attachmentResume: '附件简历已存储，需具备简历查看权限后访问',
    },
    deliveryRecord: [
      { time: '2026-07-01 09:18:00', status: '已投递', source: '求职者', remark: '小程序主动投递' },
      { time: '2026-07-01 09:42:00', status: '生成线索', source: '系统', remark: '等待客服首访' },
    ],
    jobInfo: {
      salary: '5,000-7,000 元/月',
      address: '上海市浦东新区张江路 88 号',
      accessibilityTags: ['无障碍办公', '辅助设备'],
    },
    followRecords: [
      { time: '2026-07-01 09:42:00', operator: '系统', target: '求职者', result: '待联系', remark: '首访任务已生成' },
    ],
    operationLogs: [
      { time: '2026-07-01 09:42:00', operator: '系统', action: '创建线索', remark: '投递成功后自动生成' },
    ],
  },
  {
    key: 'lead-1002',
    leadId: 'lead-1002',
    candidateName: '赵敏',
    maskedMobile: '136****9021',
    jobTitle: '客服专员',
    companyName: '杭州益行服务有限公司',
    city: '杭州市',
    leadStatus: 'pending_follow',
    applicationStatus: ApplicationStatus.Viewed,
    interviewStatus: InterviewStatus.PendingConfirmation,
    source: 'platform_record',
    appliedAt: '2026-06-30 15:10:00',
    updatedAt: '2026-07-01 08:55:00',
    statusEnteredAt: '2026-06-30 15:10:00',
    statusDurationHours: 42,
    statusDurationLabel: '1 天 18 小时',
    isResumeSlaOverdue: false,
    currentStaff: '刘青',
    resumeSummary: {
      education: '本科 / 社会工作',
      experience: '2 年线上客服经验',
      expectedCity: '杭州市',
      expectedRole: '客服、用户运营',
      accessibilityNeeds: ['可远程', '弹性沟通'],
      completeness: '88%',
      attachmentResume: '附件简历已存储，当前 mock 不开放下载',
    },
    deliveryRecord: [
      { time: '2026-06-30 15:10:00', status: '已投递', source: '平台客服代录', remark: '电话确认后代录投递意向' },
      { time: '2026-07-01 08:55:00', status: '企业已查看', source: '企业', remark: '简历匹配状态更新为企业已查看' },
    ],
    jobInfo: {
      salary: '面议',
      address: '杭州市西湖区文三路 168 号',
      accessibilityTags: ['可远程'],
    },
    followRecords: [
      { time: '2026-06-30 16:20:00', operator: '刘青', target: '求职者', result: '已联系', remark: '候选人确认可远程办公' },
    ],
    operationLogs: [
      { time: '2026-06-30 15:10:00', operator: '刘青', action: '平台代录投递', remark: '保留电话沟通记录编号' },
    ],
  },
  {
    key: 'lead-1003',
    leadId: 'lead-1003',
    candidateName: '李晓华',
    maskedMobile: '139****7310',
    jobTitle: '仓储助理',
    companyName: '苏州惠通人力资源有限公司',
    city: '苏州市',
    leadStatus: 'following',
    applicationStatus: ApplicationStatus.Viewed,
    source: 'miniapp_delivery',
    appliedAt: '2026-06-27 10:35:00',
    updatedAt: '2026-07-01 09:05:00',
    statusEnteredAt: '2026-06-28 09:12:00',
    statusDurationHours: 72,
    statusDurationLabel: '3 天',
    isResumeSlaOverdue: true,
    currentStaff: '周岚',
    resumeSummary: {
      education: '高中 / 已完成职业培训',
      experience: '1 年仓储分拣经验',
      expectedCity: '苏州市',
      expectedRole: '仓储、库房整理',
      accessibilityNeeds: ['岗位适配评估', '辅助就业'],
      completeness: '84%',
      attachmentResume: '附件简历已存储，涉及隐私需二次授权',
    },
    deliveryRecord: [
      { time: '2026-06-27 10:35:00', status: '已投递', source: '求职者', remark: '小程序投递' },
      { time: '2026-06-28 09:12:00', status: '企业已查看', source: '企业', remark: '企业查看简历后未反馈' },
    ],
    jobInfo: {
      salary: '4,500-6,000 元/月',
      address: '苏州市吴中区工业园 6 号仓',
      accessibilityTags: ['辅助设备', '岗位适配评估'],
    },
    followRecords: [
      { time: '2026-07-01 09:05:00', operator: '周岚', target: '企业', result: '已记录', remark: '企业已查看超过 2 天，列表仅标红持续时间' },
    ],
    operationLogs: [
      { time: '2026-07-01 09:05:00', operator: '系统', action: 'SLA 展示', remark: '未写入新的线索状态' },
    ],
  },
  {
    key: 'lead-1004',
    leadId: 'lead-1004',
    candidateName: '陈峰',
    maskedMobile: '137****4426',
    jobTitle: '数据标注员',
    companyName: '南京星桥智能科技有限公司',
    city: '南京市',
    leadStatus: 'pending_assignment',
    applicationStatus: ApplicationStatus.Submitted,
    source: 'operation_recommend',
    appliedAt: '2026-07-01 10:02:00',
    updatedAt: '2026-07-01 10:02:00',
    statusEnteredAt: '2026-07-01 10:02:00',
    statusDurationHours: 0,
    statusDurationLabel: '刚刚',
    isResumeSlaOverdue: false,
    currentStaff: '待分配',
    resumeSummary: {
      education: '本科 / 计算机应用',
      experience: '熟悉图片与文本标注工具',
      expectedCity: '南京市',
      expectedRole: '数据标注、质检',
      accessibilityNeeds: ['可远程', '办公支持'],
      completeness: '90%',
      attachmentResume: '附件简历未授权展示，仅保留文件记录',
    },
    deliveryRecord: [
      { time: '2026-07-01 10:02:00', status: '已投递', source: '运营推荐', remark: '运营匹配后生成线索' },
    ],
    jobInfo: {
      salary: '6,000-8,000 元/月',
      address: '南京市建邺区云龙山路 99 号',
      accessibilityTags: ['可远程', '弹性沟通'],
    },
    followRecords: [],
    operationLogs: [
      { time: '2026-07-01 10:02:00', operator: '系统', action: '创建线索', remark: '运营推荐生成' },
    ],
  },
  {
    key: 'lead-1005',
    leadId: 'lead-1005',
    candidateName: '周宁',
    maskedMobile: '135****8088',
    jobTitle: '前台接待',
    companyName: '成都安平物业服务有限公司',
    city: '成都市',
    leadStatus: 'completed',
    applicationStatus: ApplicationStatus.InterviewInvited,
    source: 'miniapp_delivery',
    appliedAt: '2026-06-29 14:28:00',
    updatedAt: '2026-07-01 09:30:00',
    statusEnteredAt: '2026-07-01 09:30:00',
    statusDurationHours: 1,
    statusDurationLabel: '1 小时',
    isResumeSlaOverdue: false,
    currentStaff: '何敏',
    completionReason: '候选人已进入企业邀约流程',
    resumeSummary: {
      education: '中专 / 酒店服务',
      experience: '4 年前台与访客接待经验',
      expectedCity: '成都市',
      expectedRole: '前台、行政接待',
      accessibilityNeeds: ['无障碍办公'],
      completeness: '95%',
      attachmentResume: '附件简历已存储，需具备简历查看权限后访问',
    },
    deliveryRecord: [
      { time: '2026-06-29 14:28:00', status: '已投递', source: '求职者', remark: '小程序投递' },
      { time: '2026-06-30 18:10:00', status: '已邀约面试', source: '企业', remark: '企业已发起面试邀约' },
    ],
    jobInfo: {
      salary: '4,000-5,500 元/月',
      address: '成都市武侯区天府大道 12 号',
      accessibilityTags: ['无障碍办公'],
    },
    followRecords: [
      { time: '2026-07-01 09:30:00', operator: '何敏', target: '求职者', result: '已联系', remark: '候选人可本周五面试' },
    ],
    operationLogs: [
      { time: '2026-07-01 09:30:00', operator: '何敏', action: '记录跟进', remark: '确认面试时间偏好' },
    ],
  },
];

function includesKeyword(values: string[], keyword?: string) {
  const normalizedKeyword = keyword?.trim().toLowerCase();

  if (!normalizedKeyword) {
    return true;
  }

  return values.some((value) => value.toLowerCase().includes(normalizedKeyword));
}

function inDateRange(value: string, dateRange?: [string, string] | null) {
  if (!dateRange) {
    return true;
  }

  const date = value.slice(0, 10);

  return date >= dateRange[0] && date <= dateRange[1];
}

function toRow(detail: LeadPoolDetail): LeadPoolRow {
  return {
    key: detail.key,
    leadId: detail.leadId,
    candidateName: detail.candidateName,
    maskedMobile: detail.maskedMobile,
    jobTitle: detail.jobTitle,
    companyName: detail.companyName,
    city: detail.city,
    leadStatus: detail.leadStatus,
    applicationStatus: detail.applicationStatus,
    interviewStatus: detail.interviewStatus,
    source: detail.source,
    appliedAt: detail.appliedAt,
    updatedAt: detail.updatedAt,
    statusEnteredAt: detail.statusEnteredAt,
    statusDurationHours: detail.statusDurationHours,
    statusDurationLabel: detail.statusDurationLabel,
    isResumeSlaOverdue: detail.isResumeSlaOverdue,
    currentStaff: detail.currentStaff,
    completionReason: detail.completionReason,
  };
}

function getApiBaseUrl() {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, '') ?? '';

  if (baseUrl.endsWith('/api/v1')) {
    return baseUrl.slice(0, -3);
  }

  return baseUrl;
}

function buildApiUrl(path: string) {
  return `${getApiBaseUrl()}${LEAD_POOL_API_BASE_PATH}${path}`;
}

function getAdminSessionAccountId() {
  return process.env.NEXT_PUBLIC_ADMIN_SESSION_ACCOUNT_ID ?? DEMO_ADMIN_SESSION_ACCOUNT_ID;
}

export function buildApplicationLeadListPath(path: string, query: LeadPoolListQuery) {
  const params = new URLSearchParams();
  const page = query.page ?? 1;
  const pageSize = query.pageSize ?? 10;
  const keyword = query.keyword?.trim();

  if (keyword) {
    params.set('keyword', keyword);
    params.set('candidateNameOrMobile', keyword);
  }
  if (query.companyName?.trim()) {
    params.set('companyName', query.companyName.trim());
  }
  if (query.jobTitle?.trim()) {
    params.set('jobTitle', query.jobTitle.trim());
  }
  if (query.leadStatus && query.leadStatus !== 'all') {
    params.set('status', query.leadStatus);
  }
  if (query.city && query.city !== 'all') {
    params.set('city', query.city);
  }
  if (query.dateRange) {
    params.set('submittedFrom', query.dateRange[0]);
    params.set('submittedTo', query.dateRange[1]);
  }
  params.set('page', String(page));
  params.set('pageSize', String(pageSize));

  const queryString = params.toString();

  return queryString ? `${path}?${queryString}` : path;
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
      [ADMIN_SESSION_ACCOUNT_HEADER]: getAdminSessionAccountId(),
      ...init?.headers,
    },
  });

  if (!response.ok) {
    throw new LeadPoolApiError(await readErrorMessage(response), response.status);
  }

  const body = (await response.json()) as unknown;

  if (!isApiResponseEnvelope<T>(body)) {
    throw new LeadPoolApiError('接口响应格式错误', 502);
  }

  return body.data;
}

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

  return matched ? `${matched[1]} ${matched[2]}:${matched[3] ?? '00'}` : value;
}

function toNonEmptyText(value: unknown, fallback = '-') {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback;
}

function maskMobile(value?: string) {
  const digits = value?.replace(/\D/g, '') ?? '';

  if (digits.length === 11) {
    return `${digits.slice(0, 3)}****${digits.slice(7)}`;
  }

  if (value && /^\d{3,4}\*{4}\d{4}$/.test(value)) {
    return value;
  }

  return '未授权展示';
}

function toLeadStatus(value?: string): LeadPoolStatus {
  if (value === 'pending_assignment' || value === DeliveryLeadStatus.New) {
    return 'pending_assignment';
  }
  if (value === 'pending_follow' || value === DeliveryLeadStatus.PendingFollow) {
    return 'pending_follow';
  }
  if (
    value === 'following' ||
    value === 'contacted' ||
    value === DeliveryLeadStatus.ContactedUser ||
    value === DeliveryLeadStatus.WaitingCompany ||
    value === DeliveryLeadStatus.CompanyTimeout ||
    value === DeliveryLeadStatus.CompanyUrged ||
    value === DeliveryLeadStatus.NextFollowScheduled
  ) {
    return 'following';
  }
  if (value === 'completed' || value === 'done' || value === DeliveryLeadStatus.Done) {
    return 'completed';
  }

  return 'pending_assignment';
}

function toApplicationStatus(value?: string): DeliveryStatus {
  if (Object.values(ApplicationStatus).some((status) => status === value)) {
    return value as DeliveryStatus;
  }

  if (value === 'delivered') {
    return ApplicationStatus.Submitted;
  }
  if (value === 'matched') {
    return ApplicationStatus.SuitablePendingInvite;
  }
  if (value === 'not_matched') {
    return ApplicationStatus.NotSuitable;
  }

  return ApplicationStatus.Submitted;
}

function toInterviewStatus(value?: string): LeadPoolInterviewStatus | undefined {
  if (Object.values(InterviewStatus).some((status) => status === value)) {
    return value as LeadPoolInterviewStatus;
  }

  return undefined;
}

function toLeadSource(value?: string): LeadPoolSource {
  if (
    value === 'candidate_apply' ||
    value === 'enterprise_invite' ||
    value === 'miniapp_delivery' ||
    value === 'platform_record' ||
    value === 'operation_recommend'
  ) {
    return value;
  }

  return 'candidate_apply';
}

function getStringArray(value?: string[]) {
  return Array.isArray(value) ? value.filter(Boolean) : [];
}

function parseBusinessTime(value?: string) {
  if (!value || value === '-') {
    return undefined;
  }

  const timestamp = new Date(value.replace(' ', 'T')).getTime();

  return Number.isNaN(timestamp) ? undefined : timestamp;
}

function getStatusDurationHours(statusEnteredAt: string, fallbackUpdatedAt: string, explicitHours?: number) {
  if (typeof explicitHours === 'number' && Number.isFinite(explicitHours)) {
    return Math.max(0, explicitHours);
  }

  const start = parseBusinessTime(statusEnteredAt) ?? parseBusinessTime(fallbackUpdatedAt);
  if (!start) {
    return 0;
  }

  return Math.max(0, Math.floor((Date.now() - start) / 36_000) / 100);
}

function formatDurationLabel(hours: number) {
  if (hours < 1) {
    return hours <= 0 ? '刚刚' : `${Math.max(1, Math.round(hours * 60))} 分钟`;
  }

  if (hours < 24) {
    return `${Math.floor(hours)} 小时`;
  }

  const days = Math.floor(hours / 24);
  const restHours = Math.floor(hours % 24);

  return restHours > 0 ? `${days} 天 ${restHours} 小时` : `${days} 天`;
}

export function isResumeMatchingSlaOverdue(applicationStatus: DeliveryStatus, statusDurationHours: number) {
  return (
    (applicationStatus === ApplicationStatus.Submitted || applicationStatus === ApplicationStatus.Viewed) &&
    statusDurationHours > 48
  );
}

function rejectUnavailableAction(): Promise<never> {
  return Promise.reject(new LeadPoolApiError(followupActionUnavailableMessage, 501));
}

export function mapApplicationLeadForDisplay(lead: ApplicationLeadDto): LeadPoolDetail {
  const candidate = lead.candidate ?? {};
  const job = lead.job ?? {};
  const appliedAt = formatBusinessDateTime(lead.appliedAt ?? lead.createdAt);
  const updatedAt = formatBusinessDateTime(lead.latestUpdatedAt ?? lead.updatedAt ?? lead.appliedAt ?? lead.createdAt);
  const statusEnteredAt = formatBusinessDateTime(lead.statusEnteredAt ?? lead.statusStartedAt ?? lead.latestUpdatedAt ?? lead.updatedAt ?? lead.appliedAt ?? lead.createdAt);
  const applicationStatus = toApplicationStatus(lead.applicationStatus ?? lead.deliveryStatus);
  const statusDurationHours = getStatusDurationHours(
    statusEnteredAt,
    updatedAt,
    typeof lead.statusDurationDays === 'number' ? lead.statusDurationDays * 24 : lead.statusDurationHours,
  );
  const resumeSummary = lead.resumeSummary ?? {};

  return {
    key: lead.leadId,
    leadId: lead.leadId,
    candidateName: toNonEmptyText(lead.candidateName ?? candidate.name, '未命名求职者'),
    maskedMobile: maskMobile(
      lead.mobileMasked ??
      lead.maskedMobile ??
      candidate.mobileMasked ??
      candidate.maskedMobile ??
      lead.mobile ??
      lead.phone ??
      candidate.mobile,
    ),
    jobTitle: toNonEmptyText(lead.jobTitle ?? job.title, '未命名职位'),
    companyName: toNonEmptyText(lead.companyName ?? lead.company?.companyName ?? lead.company?.name, '未命名企业'),
    city: toNonEmptyText(lead.city ?? candidate.expectedCity),
    leadStatus: toLeadStatus(lead.leadStatus),
    applicationStatus,
    interviewStatus: toInterviewStatus(lead.interviewStatus),
    source: toLeadSource(lead.source),
    appliedAt,
    updatedAt,
    statusEnteredAt,
    statusDurationHours,
    statusDurationLabel: toNonEmptyText(lead.statusDurationLabel, formatDurationLabel(statusDurationHours)),
    isResumeSlaOverdue: isResumeMatchingSlaOverdue(applicationStatus, statusDurationHours),
    currentStaff: toNonEmptyText(lead.currentStaff ?? lead.assignedTo ?? lead.assignedStaffName, '待分配'),
    completionReason: lead.completionReason,
    resumeSummary: {
      education: toNonEmptyText(resumeSummary.education ?? candidate.education),
      experience: toNonEmptyText(resumeSummary.experience ?? candidate.experience),
      expectedCity: toNonEmptyText(resumeSummary.expectedCity ?? candidate.expectedCity ?? lead.city),
      expectedRole: toNonEmptyText(resumeSummary.expectedRole ?? candidate.expectedRole),
      accessibilityNeeds: getStringArray(resumeSummary.accessibilityNeeds ?? candidate.accessibilityNeeds),
      completeness: toNonEmptyText(resumeSummary.completeness ?? candidate.resumeCompleteness),
      attachmentResume: '附件简历需具备简历查看权限后访问',
    },
    deliveryRecord: lead.deliveryRecord ?? lead.deliveryRecords ?? [],
    jobInfo: {
      salary: toNonEmptyText(job.salary),
      address: toNonEmptyText(job.address),
      accessibilityTags: getStringArray(job.accessibilityTags),
    },
    followRecords: lead.followUpRecords ?? lead.followRecords ?? [],
    operationLogs: lead.operationLogs ?? [],
  };
}

const mockLeadPoolApi: LeadPoolApiAdapter = {
  async list(query = {}) {
    return mockLeadDetails
      .filter((lead) =>
        includesKeyword([lead.candidateName, lead.maskedMobile], query.keyword) &&
        includesKeyword([lead.companyName], query.companyName) &&
        includesKeyword([lead.jobTitle], query.jobTitle) &&
        (!query.leadStatus || query.leadStatus === 'all' || lead.leadStatus === query.leadStatus) &&
        (!query.city || query.city === 'all' || lead.city === query.city) &&
        inDateRange(lead.appliedAt, query.dateRange),
      )
      .map(toRow);
  },

  async detail(leadId) {
    const detail = mockLeadDetails.find((lead) => lead.leadId === leadId);

    if (!detail) {
      throw new Error('线索不存在');
    }

    return detail;
  },

  followup: rejectUnavailableAction,
  complete: rejectUnavailableAction,
  assign: rejectUnavailableAction,
};

const applicationLeadApi: LeadPoolApiAdapter = {
  async list(query = {}) {
    const data = await requestJson<PageResponseDto<ApplicationLeadDto> | ApplicationLeadDto[]>(
      buildApplicationLeadListPath('/admin/application-leads', query),
    );
    const items = Array.isArray(data) ? data : data.items;

    if (!Array.isArray(items)) {
      throw new LeadPoolApiError('接口响应格式错误', 502);
    }

    return items.map((item) => toRow(mapApplicationLeadForDisplay(item)));
  },

  async detail(leadId) {
    const data = await requestJson<ApplicationLeadDto>(`/admin/application-leads/${encodeURIComponent(leadId)}`);

    return mapApplicationLeadForDisplay(data);
  },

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

    return mapApplicationLeadForDisplay(data);
  },

  async complete(payload) {
    const body: CompleteApplicationLeadRequestBody = {
      completionReason: payload.reason,
    };
    const data = await requestJson<ApplicationLeadDto>(
      buildLeadPoolActionPath('complete', payload.leadId),
      buildPostRequestInit(body),
    );

    return mapApplicationLeadForDisplay(data);
  },

  async assign(payload) {
    const body: AssignApplicationLeadRequestBody = {
      assignedTo: payload.assignedTo,
    };
    const data = await requestJson<ApplicationLeadDto>(
      buildLeadPoolActionPath('assign', payload.leadId),
      buildPostRequestInit(body),
    );

    return mapApplicationLeadForDisplay(data);
  },
};

export const leadPoolApi: LeadPoolApiAdapter =
  LEAD_POOL_API_SOURCE === 'api' ? applicationLeadApi : mockLeadPoolApi;
