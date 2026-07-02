'use client';

import {
  ApplicationStatus,
  InterviewStatus,
} from '@nuanyi/shared-kernel';
import type {
  ApplicationLeadDto,
  LeadPoolApiAdapter,
  LeadPoolDetail,
  LeadPoolListQuery,
} from './lead-pool-contract';
import {
  mapApplicationLeadForDisplay,
  toRow,
} from './lead-pool-mapper';
import {
  ADMIN_SESSION_ACCOUNT_HEADER,
  LEAD_POOL_API_BASE_PATH,
  LEAD_POOL_API_SOURCE,
  LeadPoolApiError,
  followupActionUnavailableMessage,
  leadPoolActionEndpoints,
} from './lead-pool-policy';

export type {
  ApplicationLeadDto,
  DeliveryStatus,
  LeadPoolApiAdapter,
  LeadPoolAssignPayload,
  LeadPoolCompletePayload,
  LeadPoolCompletionReason,
  LeadPoolDetail,
  LeadPoolFollowupPayload,
  LeadPoolInterviewStatus,
  LeadPoolListQuery,
  LeadPoolRow,
  LeadPoolSource,
  LeadPoolStatus,
} from './lead-pool-contract';
export {
  leadPoolActionMatrix,
  leadPoolCompletionReasonLabelMap,
  leadPoolWorkflowStatuses,
  leadSourceLabelMap,
  leadStatusBadgeMetaMap,
  leadStatusLabelMap,
  deliveryStatusLabelMap,
  interviewStatusLabelMap,
} from './lead-pool-meta';
export type { LeadPoolActionKey } from './lead-pool-meta';
export {
  isResumeMatchingSlaOverdue,
  mapApplicationLeadForDisplay,
  toRow,
} from './lead-pool-mapper';
export {
  ADMIN_SESSION_ACCOUNT_HEADER,
  LEAD_POOL_ACTION_REAL_API_POLICY,
  LEAD_POOL_API_BASE_PATH,
  LEAD_POOL_API_SOURCE,
  LEAD_POOL_DEFAULT_API_SOURCE,
  LEAD_POOL_SEARCH_TRIGGER,
  LEAD_POOL_TABLE_SCROLL_X,
  LeadPoolApiError,
  followupActionUnavailableMessage,
  getSafeLeadPoolActionErrorMessage,
  getSafeLeadPoolReadErrorMessage,
  leadPoolActionEndpoints,
  leadPoolApiEndpoints,
  leadPoolApiQueryKeys,
  leadPoolForbiddenApiQueryKeys,
} from './lead-pool-policy';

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

const DEMO_ADMIN_SESSION_ACCOUNT_ID = 'platform-auditor-demo';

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

function rejectUnavailableAction(): Promise<never> {
  return Promise.reject(new LeadPoolApiError(followupActionUnavailableMessage, 501));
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
