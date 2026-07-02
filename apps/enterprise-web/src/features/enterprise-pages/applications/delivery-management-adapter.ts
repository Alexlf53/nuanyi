import {
  ApplicationStatus,
  applicationStatusMeta,
  type EnterpriseApplicationActionResultDto,
  type EnterpriseApplicationAvailableActionDto,
  type EnterpriseSession,
  type InviteEnterpriseApplicationInterviewRequestDto,
  InterviewStatus,
  interviewStatusLabelMap,
} from '@nuanyi/shared-kernel';

export type DeliveryStatus = ApplicationStatus;
export type DeliveryActionType = 'mark_suitable' | 'mark_not_suitable' | 'invite_interview';
export type VisibleDeliveryStatus =
  | ApplicationStatus.Submitted
  | ApplicationStatus.Viewed
  | ApplicationStatus.SuitablePendingInvite
  | ApplicationStatus.NotSuitable
  | ApplicationStatus.Cancelled
  | ApplicationStatus.InterviewInvited;

export interface DeliveryActionState {
  enabled: boolean;
  reason?: string;
}

export interface DeliveryActionFeedback {
  actionType: DeliveryActionType;
  ok: boolean;
  message: string;
  actionExecuted: boolean;
  detail?: DeliveryRecord;
}

export interface DeliveryRecordInterviewState {
  label: string;
  source: 'application' | 'interview';
}

export interface EnterpriseDeliverySessionContext {
  companyId: string;
  accountId: string;
}

export interface DeliveryListQuery {
  keyword?: string;
  jobTitle?: string;
  candidateName?: string;
  status?: VisibleDeliveryStatus | 'all';
  resumeExperience?: string | 'all';
  resumeEducation?: string | 'all';
  page?: number;
  pageSize?: number;
}

export interface DeliveryRecord {
  deliveryId: string;
  candidateName: string;
  maskedMobile: string;
  city: string;
  resumeEducation: string;
  resumeExperience: string;
  disabilityInfo: string;
  certificationStatus: string;
  expectedPosition: string;
  expectedCity: string;
  expectedSalary: string;
  jobTitle: string;
  jobCity: string;
  jobSalary: string;
  status: DeliveryStatus;
  interviewStatus?: InterviewStatus;
  interviewState?: DeliveryRecordInterviewState;
  availableActions: Record<DeliveryActionType, DeliveryActionState>;
  statusSource: string;
  owner: string;
  submittedAt: string;
  updatedAt: string;
  accessibilityTags: string[];
  skills: string[];
  educationSummary: string;
  workSummary: string;
  attachmentResumeName?: string;
  contactVisibilityNote: string;
  latestNote: string;
  statusNote?: string;
}

export interface DeliveryListResult {
  items: DeliveryRecord[];
  total: number;
}

export const deliveryResumeFieldLabels = {
  resumeEducation: '最高学历',
  resumeExperience: '工作年限',
} as const;

type DeliveryApiSource = 'mock' | 'api';
type DeliveryApiStatusSource = 'enterprise' | 'platform' | 'system';
type DeliveryApiEducationExperience = {
  school?: string;
  degree?: string;
  major?: string;
};
type DeliveryApiWorkExperience = {
  company?: string;
  title?: string;
  description?: string;
};

interface DeliveryApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  };
}

interface DeliveryApiListData {
  items?: DeliveryApiListItemDto[];
  pagination?: {
    totalItems?: number;
  };
  total?: number;
}

interface DeliveryApiListItemDto {
  applicationId?: string;
  job?: {
    jobId?: string;
    jobGroupId?: string;
    title?: string;
  };
  resumeSummary?: {
    userId?: string;
    name?: string;
    mobileMasked?: string;
    highestEducation?: string;
    workYears?: string;
    jobExpectationTitle?: string;
    cities?: string[];
  };
  status?: ApplicationStatus;
  interviewStatus?: InterviewStatus;
  statusSource?: DeliveryApiStatusSource;
  availableActions?: EnterpriseApplicationAvailableActionDto[];
  submittedAt?: string;
  updatedAt?: string;
}

interface DeliveryApiDetailDto extends DeliveryApiListItemDto {
  company?: {
    companyId?: string;
    companyName?: string;
  };
  resumeSnapshot?: {
    resumeId?: string;
    userId?: string;
    name?: string;
    mobileMasked?: string;
    basicInfo?: {
      name?: string;
      mobileMasked?: string;
      gender?: string;
      birthMonth?: string;
      highestEducation?: string;
      workYears?: string;
    };
    disabilityInfo?: {
      disabilityType?: string;
      disabilityLevel?: string;
      disabilityAuthStatus?: string;
    };
    jobExpectations?: Array<{
      expectationId?: string;
      title?: string;
      cities?: string[];
      salaryExpectation?: string;
    }>;
    experienceSummary?: {
      educationExperiences?: DeliveryApiEducationExperience[];
      workExperiences?: DeliveryApiWorkExperience[];
      skills?: string[];
    };
    accessibilityTags?: string[];
    completenessScore?: number;
    missingRequiredFields?: string[];
    updatedAt?: string;
  };
  statusHistory?: Array<{
    historyId?: string;
    fromStatus?: ApplicationStatus;
    toStatus?: ApplicationStatus;
    sourceType?: DeliveryApiStatusSource;
    operatorId?: string;
    remark?: string;
    createdAt?: string;
  }>;
  viewedAt?: string;
}

export const deliveryStatusMeta: Record<VisibleDeliveryStatus, { label: string; color: string }> = {
  [ApplicationStatus.Submitted]: { label: applicationStatusMeta[ApplicationStatus.Submitted].label, color: '#d48806' },
  [ApplicationStatus.Viewed]: { label: applicationStatusMeta[ApplicationStatus.Viewed].label, color: '#1677ff' },
  [ApplicationStatus.SuitablePendingInvite]: { label: applicationStatusMeta[ApplicationStatus.SuitablePendingInvite].label, color: '#389e0d' },
  [ApplicationStatus.NotSuitable]: { label: applicationStatusMeta[ApplicationStatus.NotSuitable].label, color: '#8c8c8c' },
  [ApplicationStatus.Cancelled]: { label: applicationStatusMeta[ApplicationStatus.Cancelled].label, color: '#8c8c8c' },
  [ApplicationStatus.InterviewInvited]: { label: applicationStatusMeta[ApplicationStatus.InterviewInvited].label, color: '#531dab' },
};

const visibleDeliveryStatuses = [
  ApplicationStatus.Submitted,
  ApplicationStatus.Viewed,
  ApplicationStatus.SuitablePendingInvite,
  ApplicationStatus.NotSuitable,
  ApplicationStatus.Cancelled,
  ApplicationStatus.InterviewInvited,
] as const satisfies readonly VisibleDeliveryStatus[];

export const deliveryWorkYearsOptions = ['应届生', '1年以内', '1-3年', '3-5年', '5-10年', '10年以上'] as const;
export const deliveryHighestEducationOptions = ['初中及以下', '中专/中技', '高中', '大专', '本科', '硕士', '博士'] as const;

const deliveryHighestEducationLegacyAliasMap = {
  中专: '中专/中技',
  中技: '中专/中技',
  '高中/中专': '中专/中技',
  研究生: '硕士',
  '硕士及以上': '硕士',
  '博士及以上': '博士',
} as const satisfies Record<string, (typeof deliveryHighestEducationOptions)[number]>;

const deliveryApiSource: DeliveryApiSource =
  process.env.NEXT_PUBLIC_ENTERPRISE_APPLICATION_API_SOURCE === 'api' ? 'api' : 'mock';

const deliveryApiBaseUrl = normalizeClientApiBaseUrl(
  process.env.NEXT_PUBLIC_API_BASE_URL ?? process.env.NEXT_PUBLIC_NUANYI_API_BASE_URL,
);

const enterpriseSessionHeaders = {
  companyId: 'x-enterprise-session-company-id',
  accountId: 'x-enterprise-session-account-id',
} as const;

const deliveryActionEndpointMap: Record<DeliveryActionType, string> = {
  mark_suitable: 'mark-suitable',
  mark_not_suitable: 'mark-not-suitable',
  invite_interview: 'invite-interview',
};

const deliveryActionPrepareOnlyMessageMap: Record<DeliveryActionType, string> = {
  mark_suitable: '标记合适待 API 接入',
  mark_not_suitable: '标记不合适待 API 接入',
  invite_interview: '邀约面试待 API 接入',
};

const deliveryActionRuntimeUnavailableMessageMap: Record<DeliveryActionType, string> = {
  mark_suitable: '标记合适暂未接入，请稍后再试',
  mark_not_suitable: '标记暂不合适暂未接入，请稍后再试',
  invite_interview: '邀约面试暂未接入，请稍后再试',
};

const deliveryActionSuccessMessageMap: Record<DeliveryActionType, string> = {
  mark_suitable: '已标记为合适',
  mark_not_suitable: '已标记为暂不合适',
  invite_interview: '已发起面试邀约',
};

const deliveryActionEnabledEnvKey = 'NEXT_PUBLIC_ENTERPRISE_APPLICATION_ACTIONS_ENABLED';
const deliveryActionApiEnabled =
  process.env.NEXT_PUBLIC_ENTERPRISE_APPLICATION_ACTIONS_ENABLED === 'true';

const statusSourceLabelMap: Record<DeliveryApiStatusSource, string> = {
  enterprise: '企业',
  platform: '平台客服',
  system: '系统',
};

const mockDeliveryRecords: DeliveryRecord[] = [
  {
    deliveryId: 'delivery-20260701-001',
    candidateName: '李明',
    maskedMobile: '138****6021',
    city: '浙江 杭州 西湖区',
    resumeEducation: '大专',
    resumeExperience: '1-3年',
    disabilityInfo: '听力残疾 / 四级',
    certificationStatus: '残疾证审核通过',
    expectedPosition: '客服专员',
    expectedCity: '杭州',
    expectedSalary: '6000 - 8000 元/月',
    jobTitle: '客服专员',
    jobCity: '浙江 杭州 西湖区',
    jobSalary: '6500 - 8000 元/月',
    status: ApplicationStatus.Submitted,
    availableActions: getDeliveryActionAvailability(ApplicationStatus.Submitted),
    statusSource: '求职者投递',
    owner: '企业 HR',
    submittedAt: '2026-07-01 09:18:22',
    updatedAt: '2026-07-01 09:18:22',
    accessibilityTags: ['接受听障', '无障碍办公'],
    skills: ['在线客服', '工单处理', '普通话沟通'],
    educationSummary: '杭州职业技术学院 · 电子商务 · 大专',
    workSummary: '2 年客户服务经验，熟悉售后工单和电话回访。',
    attachmentResumeName: '李明-客服专员-附件简历.pdf',
    contactVisibilityNote: '联系方式按投递授权脱敏展示，真实展示规则待 API/隐私口径确认。',
    latestNote: '新投递，等待企业查看在线简历快照。',
  },
  {
    deliveryId: 'delivery-20260701-002',
    candidateName: '王珊',
    maskedMobile: '139****1186',
    city: '江苏 苏州 工业园区',
    resumeEducation: '本科',
    resumeExperience: '3-5年',
    disabilityInfo: '肢体残疾 / 三级',
    certificationStatus: '残疾证审核通过',
    expectedPosition: '仓储文员',
    expectedCity: '苏州',
    expectedSalary: '7000 - 9000 元/月',
    jobTitle: '仓储文员',
    jobCity: '江苏 苏州 工业园区',
    jobSalary: '7000 - 8500 元/月',
    status: ApplicationStatus.Viewed,
    availableActions: getDeliveryActionAvailability(ApplicationStatus.Viewed),
    statusSource: '企业',
    owner: '企业 HR',
    submittedAt: '2026-06-30 16:42:10',
    updatedAt: '2026-07-01 08:45:36',
    accessibilityTags: ['电梯通勤', '无障碍办公'],
    skills: ['Excel', '库存台账', 'ERP 录入'],
    educationSummary: '苏州大学 · 物流管理 · 本科',
    workSummary: '4 年仓储文职经验，处理出入库台账和供应商对账。',
    attachmentResumeName: '王珊-仓储文员.docx',
    contactVisibilityNote: '手机号已脱敏；本轮 mock 不展示身份证号、残疾证号等敏感字段。',
    latestNote: '企业已查看，尚未给出反馈。',
  },
  {
    deliveryId: 'delivery-20260630-003',
    candidateName: '赵晨',
    maskedMobile: '137****9048',
    city: '上海 浦东新区',
    resumeEducation: '中专/中技',
    resumeExperience: '1年以内',
    disabilityInfo: '视力残疾 / 四级',
    certificationStatus: '残疾证审核通过',
    expectedPosition: '数据录入',
    expectedCity: '上海',
    expectedSalary: '5000 - 6500 元/月',
    jobTitle: '数据录入',
    jobCity: '上海 浦东新区',
    jobSalary: '5000 - 7000 元/月',
    status: ApplicationStatus.ContinueProcessing,
    availableActions: getDeliveryActionAvailability(ApplicationStatus.ContinueProcessing),
    statusSource: '平台客服',
    owner: '企业管理员',
    submittedAt: '2026-06-30 11:21:45',
    updatedAt: '2026-06-30 18:08:30',
    accessibilityTags: ['读屏友好', '可远程'],
    skills: ['文字录入', '表格整理', '基础校对'],
    educationSummary: '上海信息技术学校 · 计算机应用 · 中专',
    workSummary: '短期数据录入项目经验，熟悉基础办公软件。',
    contactVisibilityNote: '联系方式展示待产品确认，当前仅展示脱敏手机号占位。',
    latestNote: '平台客服催办后，企业继续评估岗位匹配度。',
  },
  {
    deliveryId: 'delivery-20260629-004',
    candidateName: '陈雨',
    maskedMobile: '136****7720',
    city: '江苏 南京 建邺区',
    resumeEducation: '大专',
    resumeExperience: '3-5年',
    disabilityInfo: '言语残疾 / 四级',
    certificationStatus: '残疾证审核通过',
    expectedPosition: '行政助理',
    expectedCity: '南京',
    expectedSalary: '5500 - 7500 元/月',
    jobTitle: '行政助理',
    jobCity: '江苏 南京 建邺区',
    jobSalary: '6000 - 7500 元/月',
    status: ApplicationStatus.SuitablePendingInvite,
    availableActions: getDeliveryActionAvailability(ApplicationStatus.SuitablePendingInvite),
    statusSource: '企业',
    owner: '企业 HR',
    submittedAt: '2026-06-29 15:03:14',
    updatedAt: '2026-06-30 14:22:09',
    accessibilityTags: ['文字沟通', '弹性通勤'],
    skills: ['行政接待', '档案管理', '会议支持'],
    educationSummary: '南京城市职业学院 · 行政管理 · 大专',
    workSummary: '3 年行政助理经验，能独立维护会议室和办公物资台账。',
    attachmentResumeName: '陈雨-行政助理.pdf',
    contactVisibilityNote: '联系方式暂以脱敏占位展示，真实授权口径待 API 契约确认。',
    latestNote: '企业标记较匹配，后续应发起面试邀约。',
  },
  {
    deliveryId: 'delivery-20260628-005',
    candidateName: '刘洋',
    maskedMobile: '135****3197',
    city: '浙江 宁波 鄞州区',
    resumeEducation: '大专',
    resumeExperience: '5-10年',
    disabilityInfo: '肢体残疾 / 四级',
    certificationStatus: '残疾证审核通过',
    expectedPosition: '门店接待',
    expectedCity: '宁波',
    expectedSalary: '面议',
    jobTitle: '门店接待',
    jobCity: '浙江 宁波 鄞州区',
    jobSalary: '面议',
    status: ApplicationStatus.NotSuitable,
    availableActions: getDeliveryActionAvailability(ApplicationStatus.NotSuitable),
    statusSource: '企业',
    owner: '企业管理员',
    submittedAt: '2026-06-28 10:12:41',
    updatedAt: '2026-06-29 17:30:02',
    accessibilityTags: ['低体力强度', '无障碍通道'],
    skills: ['客户接待', '收银协助', '门店陈列'],
    educationSummary: '宁波职业技术学院 · 市场营销 · 大专',
    workSummary: '多年门店服务经验，偏好稳定排班。',
    contactVisibilityNote: '本轮不展示身份证号、残疾证号等敏感字段。',
    latestNote: '企业已反馈不合适，后续真实流程需写入状态历史。',
  },
];

export function createEnterpriseDeliverySessionContext(session: EnterpriseSession): EnterpriseDeliverySessionContext {
  return {
    companyId: session.company.id,
    accountId: session.account.id,
  };
}

export async function listEnterpriseDeliveries(
  query: DeliveryListQuery = {},
  sessionContext?: EnterpriseDeliverySessionContext,
): Promise<DeliveryListResult> {
  if (deliveryApiSource === 'api') {
    ensureEnterpriseDeliverySessionContext(sessionContext);
    return listEnterpriseDeliveriesFromApi(query, sessionContext);
  }

  await waitForMockLatency();

  const items = mockDeliveryRecords.filter((record) => matchesDeliveryQuery(record, query));
  return {
    items,
    total: items.length,
  };
}

export async function getEnterpriseDelivery(
  deliveryId: string,
  sessionContext?: EnterpriseDeliverySessionContext,
): Promise<DeliveryRecord> {
  if (deliveryApiSource === 'api') {
    ensureEnterpriseDeliverySessionContext(sessionContext);
    const detail = await requestEnterpriseDeliveryApi<DeliveryApiDetailDto>(`/enterprise/applications/${deliveryId}`, {
      method: 'GET',
      cache: 'no-store',
      sessionContext,
    });
    return fromEnterpriseApplicationDetailDto(detail);
  }

  await waitForMockLatency();

  const record = mockDeliveryRecords.find((item) => item.deliveryId === deliveryId);
  if (!record) {
    throw new Error('简历记录不存在');
  }

  return record;
}

export function mapEnterpriseApplicationDtoForTypecheck(dto: DeliveryApiDetailDto): DeliveryRecord {
  return fromEnterpriseApplicationDetailDto(dto);
}

export function getVisibleDeliveryStatuses(): VisibleDeliveryStatus[] {
  return [...visibleDeliveryStatuses];
}

export function getDeliveryDisplayStatus(status: DeliveryStatus): VisibleDeliveryStatus {
  switch (status) {
    case ApplicationStatus.Processing:
    case ApplicationStatus.ContinueProcessing:
    case ApplicationStatus.CompanyTimeout:
    case ApplicationStatus.InviteTimeout:
    case ApplicationStatus.PlatformFollowing:
      return ApplicationStatus.Viewed;
    case ApplicationStatus.InterviewPendingUser:
    case ApplicationStatus.InterviewAccepted:
    case ApplicationStatus.InterviewRejected:
    case ApplicationStatus.InterviewCompleted:
      return ApplicationStatus.InterviewInvited;
    case ApplicationStatus.Submitted:
    case ApplicationStatus.Viewed:
    case ApplicationStatus.SuitablePendingInvite:
    case ApplicationStatus.NotSuitable:
    case ApplicationStatus.Cancelled:
    case ApplicationStatus.InterviewInvited:
      return status;
    default:
      return ApplicationStatus.Viewed;
  }
}

export function resolveDeliveryStatusMeta(status: DeliveryStatus): { label: string; color: string } {
  return deliveryStatusMeta[getDeliveryDisplayStatus(status)];
}

export function getDeliveryStatusNote(status: DeliveryStatus): string | undefined {
  switch (status) {
    case ApplicationStatus.Processing:
      return '历史兼容：企业处理中已不再作为新的简历匹配状态写入。';
    case ApplicationStatus.ContinueProcessing:
      return '历史兼容：继续处理中已下线，后续应直接给出合适、不合适或邀约面试结果。';
    case ApplicationStatus.CompanyTimeout:
      return '平台线索/SLA 提示：企业超时未反馈，不属于企业端新的简历匹配状态。';
    case ApplicationStatus.InviteTimeout:
      return '平台线索/SLA 提示：合适后超时未邀约，不属于企业端新的简历匹配状态。';
    case ApplicationStatus.PlatformFollowing:
      return '平台跟进信息：平台客服正在跟进，该信息只作为 read model 辅助展示。';
    case ApplicationStatus.InterviewPendingUser:
    case ApplicationStatus.InterviewAccepted:
    case ApplicationStatus.InterviewRejected:
    case ApplicationStatus.InterviewCompleted:
      return '历史兼容：邀约后的确认/结果属于面试状态，企业端简历匹配状态统一展示为“已邀约面试”。';
    default:
      return undefined;
  }
}

export function getDeliveryActionAvailability(
  status: DeliveryStatus,
): Record<DeliveryActionType, DeliveryActionState> {
  const disabledByDefault = {
    mark_suitable: { enabled: false },
    mark_not_suitable: { enabled: false },
    invite_interview: { enabled: false },
  } satisfies Record<DeliveryActionType, DeliveryActionState>;

  switch (status) {
    case ApplicationStatus.Submitted:
    case ApplicationStatus.Viewed:
      return {
        mark_suitable: { enabled: true },
        mark_not_suitable: { enabled: true },
        invite_interview: { enabled: true },
      };
    case ApplicationStatus.SuitablePendingInvite:
      return {
        mark_suitable: { enabled: false, reason: '当前已是合适状态' },
        mark_not_suitable: { enabled: true },
        invite_interview: { enabled: true },
      };
    case ApplicationStatus.NotSuitable:
      return {
        mark_suitable: { enabled: true },
        mark_not_suitable: { enabled: false, reason: '当前已是不合适状态' },
        invite_interview: { enabled: false, reason: '请先恢复为可继续处理的简历匹配状态' },
      };
    case ApplicationStatus.InterviewInvited:
    case ApplicationStatus.InterviewPendingUser:
    case ApplicationStatus.InterviewAccepted:
    case ApplicationStatus.InterviewRejected:
    case ApplicationStatus.InterviewCompleted:
      return {
        mark_suitable: { enabled: false, reason: '已进入面试阶段，请在面试流程中继续处理' },
        mark_not_suitable: { enabled: false, reason: '已进入面试阶段，请在面试流程中继续处理' },
        invite_interview: { enabled: false, reason: '已存在面试邀约或面试记录' },
      };
    case ApplicationStatus.ContinueProcessing:
    case ApplicationStatus.Processing:
      return {
        mark_suitable: { enabled: false, reason: '历史兼容状态，等待 API 返回可执行动作' },
        mark_not_suitable: { enabled: false, reason: '历史兼容状态，等待 API 返回可执行动作' },
        invite_interview: { enabled: false, reason: '历史兼容状态，等待 API 返回可执行动作' },
      };
    case ApplicationStatus.Cancelled:
      return {
        mark_suitable: { enabled: false, reason: '当前投递已取消' },
        mark_not_suitable: { enabled: false, reason: '当前投递已取消' },
        invite_interview: { enabled: false, reason: '当前投递已取消' },
      };
    case ApplicationStatus.CompanyTimeout:
    case ApplicationStatus.InviteTimeout:
    case ApplicationStatus.PlatformFollowing:
      return {
        mark_suitable: { enabled: false, reason: '当前为历史兼容 SLA/催办状态，等待 API 返回可执行动作' },
        mark_not_suitable: { enabled: false, reason: '当前为历史兼容 SLA/催办状态，等待 API 返回可执行动作' },
        invite_interview: { enabled: false, reason: '当前为历史兼容 SLA/催办状态，等待 API 返回可执行动作' },
      };
    default:
      return disabledByDefault;
  }
}

export function getDeliveryActionRequestPath(deliveryId: string, actionType: DeliveryActionType): string {
  return `/enterprise/applications/${deliveryId}/actions/${deliveryActionEndpointMap[actionType]}`;
}

export function buildDeliveryActionRequest(
  deliveryId: string,
  actionType: DeliveryActionType,
): {
  path: string;
  method: 'POST';
  body: MarkEnterpriseDeliveryActionRequest;
} {
  return {
    path: getDeliveryActionRequestPath(deliveryId, actionType),
    method: 'POST',
    body: buildDeliveryActionRequestBody(actionType),
  };
}

export function getDeliveryActionExecutionReadiness(): {
  apiMode: boolean;
  actionApiEnabled: boolean;
  canExecute: boolean;
  envKey: string;
} {
  return {
    apiMode: deliveryApiSource === 'api',
    actionApiEnabled: deliveryActionApiEnabled,
    canExecute: deliveryApiSource === 'api' && deliveryActionApiEnabled,
    envKey: deliveryActionEnabledEnvKey,
  };
}

export function normalizeDeliveryHighestEducation(value: string | undefined): string {
  if (!value) {
    return '未填写';
  }

  return deliveryHighestEducationLegacyAliasMap[value as keyof typeof deliveryHighestEducationLegacyAliasMap] ?? value;
}

export function normalizeDeliveryWorkYears(value: string | undefined): string {
  if (!value) {
    return '未填写';
  }

  if (deliveryWorkYearsOptions.some((option) => option === value)) {
    return value;
  }

  if (value === '应届' || value === '应届毕业生' || value === '0年') {
    return '应届生';
  }

  const matchedYears = value.match(/^(\d+)(?:\+)?年$/);
  if (!matchedYears) {
    return value;
  }

  const years = Number(matchedYears[1]);
  if (years < 1) {
    return '应届生';
  }
  if (years < 2) {
    return '1年以内';
  }
  if (years <= 3) {
    return '1-3年';
  }
  if (years <= 5) {
    return '3-5年';
  }
  if (years <= 10) {
    return '5-10年';
  }

  return '10年以上';
}

export async function prepareEnterpriseDeliveryAction(
  delivery: Pick<DeliveryRecord, 'deliveryId' | 'status' | 'availableActions'>,
  actionType: DeliveryActionType,
  sessionContext?: EnterpriseDeliverySessionContext,
): Promise<DeliveryActionFeedback> {
  const actionState = delivery.availableActions?.[actionType] ?? getDeliveryActionAvailability(delivery.status)[actionType];
  if (!actionState.enabled) {
    return {
      actionType,
      ok: false,
      message: actionState.reason ?? '当前状态暂不可执行该操作',
      actionExecuted: false,
    };
  }

  if (deliveryApiSource !== 'api') {
    await waitForMockLatency();
    return {
      actionType,
      ok: false,
      actionExecuted: false,
      message: deliveryActionPrepareOnlyMessageMap[actionType],
    };
  }

  if (!deliveryActionApiEnabled) {
    return {
      actionType,
      ok: false,
      actionExecuted: false,
      message: `${deliveryActionRuntimeUnavailableMessageMap[actionType]}（需开启 ${deliveryActionEnabledEnvKey}）`,
    };
  }

  try {
    ensureEnterpriseDeliverySessionContext(sessionContext);
    const request = buildDeliveryActionRequest(delivery.deliveryId, actionType);
    const result = await requestEnterpriseDeliveryApi<EnterpriseApplicationActionResultDto>(request.path, {
      method: request.method,
      body: JSON.stringify(request.body),
      cache: 'no-store',
      sessionContext,
    });
    return {
      actionType,
      ok: true,
      actionExecuted: true,
      message: deliveryActionSuccessMessageMap[actionType],
      detail: fromEnterpriseApplicationActionResultDto(result),
    };
  } catch (error) {
    return {
      actionType,
      ok: false,
      actionExecuted: false,
      message: error instanceof Error ? toReadableEnterpriseDeliveryApiError(error.message) : '操作失败',
    };
  }
}

export function getInterviewStatusLabelForDisplay(status: ApplicationStatus | InterviewStatus): string {
  switch (status) {
    case ApplicationStatus.InterviewPendingUser:
      return interviewStatusLabelMap[InterviewStatus.PendingConfirmation];
    case ApplicationStatus.InterviewAccepted:
      return interviewStatusLabelMap[InterviewStatus.Accepted];
    case ApplicationStatus.InterviewRejected:
      return interviewStatusLabelMap[InterviewStatus.Rejected];
    case ApplicationStatus.InterviewCompleted:
      return interviewStatusLabelMap[InterviewStatus.Completed];
    default:
      return interviewStatusLabelMap[status as InterviewStatus];
  }
}

export function getDeliveryInterviewStateForDisplay(
  status: DeliveryStatus,
  interviewStatus?: InterviewStatus,
): DeliveryRecordInterviewState | undefined {
  if (interviewStatus) {
    return {
      label: getInterviewStatusLabelForDisplay(interviewStatus),
      source: 'interview',
    };
  }

  switch (status) {
    case ApplicationStatus.InterviewPendingUser:
    case ApplicationStatus.InterviewAccepted:
    case ApplicationStatus.InterviewRejected:
    case ApplicationStatus.InterviewCompleted:
      return {
        label: getInterviewStatusLabelForDisplay(status),
        source: 'application',
      };
    default:
      return undefined;
  }
}

function ensureEnterpriseDeliverySessionContext(
  sessionContext: EnterpriseDeliverySessionContext | undefined,
): asserts sessionContext is EnterpriseDeliverySessionContext {
  if (!sessionContext?.companyId || !sessionContext.accountId) {
    throw new Error('企业登录态失效，请重新登录后再查看简历');
  }
}

async function listEnterpriseDeliveriesFromApi(
  query: DeliveryListQuery,
  sessionContext: EnterpriseDeliverySessionContext,
): Promise<DeliveryListResult> {
  const queryParams = buildEnterpriseDeliveryApiListQuery(query);

  const data = await requestEnterpriseDeliveryApi<DeliveryApiListData | DeliveryApiListItemDto[]>(
    `/enterprise/applications?${queryParams.toString()}`,
    {
      method: 'GET',
      cache: 'no-store',
      sessionContext,
    },
  );

  const items = Array.isArray(data) ? data : data.items ?? [];
  return {
    items: items.map(fromEnterpriseApplicationListItemDto),
    total: Array.isArray(data) ? data.length : data.pagination?.totalItems ?? data.total ?? items.length,
  };
}

export function buildEnterpriseDeliveryApiListQuery(query: DeliveryListQuery): URLSearchParams {
  const queryParams = new URLSearchParams({
    page: String(query.page ?? 1),
    pageSize: String(query.pageSize ?? 50),
    _: String(Date.now()),
  });

  appendTrimmedQueryParam(queryParams, 'keyword', query.keyword);
  appendTrimmedQueryParam(queryParams, 'candidateName', query.candidateName);
  appendTrimmedQueryParam(queryParams, 'jobTitle', query.jobTitle);
  appendSelectQueryParam(queryParams, 'status', query.status);

  // API 第二刀同时兼容 experience/education 与 resumeExperience/resumeEducation；企业端优先发送简历语义字段。
  if (appendSelectQueryParam(queryParams, 'resumeExperience', query.resumeExperience)) {
    appendSelectQueryParam(queryParams, 'experience', query.resumeExperience);
  }
  if (appendSelectQueryParam(queryParams, 'resumeEducation', query.resumeEducation)) {
    appendSelectQueryParam(queryParams, 'education', query.resumeEducation);
  }

  return queryParams;
}

function appendTrimmedQueryParam(queryParams: URLSearchParams, key: string, value: string | undefined): boolean {
  const normalizedValue = value?.trim();
  if (!normalizedValue) {
    return false;
  }

  queryParams.set(key, normalizedValue);
  return true;
}

function appendSelectQueryParam(
  queryParams: URLSearchParams,
  key: string,
  value: string | 'all' | undefined,
): boolean {
  if (!value || value === 'all') {
    return false;
  }

  queryParams.set(key, value);
  return true;
}

async function requestEnterpriseDeliveryApi<T>(
  path: string,
  init: RequestInit & { sessionContext: EnterpriseDeliverySessionContext },
): Promise<T> {
  const { sessionContext, ...requestInit } = init;
  const response = await fetch(resolveEnterpriseDeliveryApiUrl(path), {
    ...requestInit,
    headers: {
      'content-type': 'application/json',
      [enterpriseSessionHeaders.companyId]: sessionContext.companyId,
      [enterpriseSessionHeaders.accountId]: sessionContext.accountId,
      ...requestInit.headers,
    },
  });

  if (!response.ok) {
    throw new Error(await resolveEnterpriseDeliveryApiErrorMessage(response));
  }

  const payload = await response.json() as DeliveryApiResponse<T>;
  if (!payload.success) {
    throw new Error(toReadableEnterpriseDeliveryApiError(payload.error?.message ?? '投递接口返回失败'));
  }
  if (payload.data === undefined) {
    throw new Error('投递接口缺少 data 字段');
  }

  return payload.data;
}

function fromEnterpriseApplicationListItemDto(dto: DeliveryApiListItemDto): DeliveryRecord {
  const applicationId = dto.applicationId;
  if (!applicationId) {
    throw new Error('投递接口缺少 applicationId');
  }

  const resumeSummary = dto.resumeSummary ?? {};
  const expectedCities = resumeSummary.cities ?? [];
  const rawStatus = dto.status ?? ApplicationStatus.Submitted;
  const status = getDeliveryDisplayStatus(rawStatus);
  const interviewState = getDeliveryInterviewStateForDisplay(rawStatus, dto.interviewStatus);
  return {
    deliveryId: applicationId,
    candidateName: resumeSummary.name ?? '未命名求职者',
    maskedMobile: resumeSummary.mobileMasked ?? '联系方式未授权',
    city: expectedCities.join(' ') || '待填写',
    resumeEducation: normalizeDeliveryHighestEducation(resumeSummary.highestEducation),
    resumeExperience: normalizeDeliveryWorkYears(resumeSummary.workYears),
    disabilityInfo: '详情中查看',
    certificationStatus: '详情中查看',
    expectedPosition: resumeSummary.jobExpectationTitle ?? '未填写',
    expectedCity: expectedCities.join('、') || '未填写',
    expectedSalary: '未填写',
    jobTitle: dto.job?.title ?? '未命名职位',
    jobCity: '详情中查看',
    jobSalary: '详情中查看',
    status,
    interviewStatus: dto.interviewStatus,
    interviewState,
    availableActions: resolveDeliveryAvailableActions(rawStatus, dto.availableActions),
    statusSource: formatStatusSource(dto.statusSource),
    owner: '企业',
    submittedAt: formatDeliveryTime(dto.submittedAt),
    updatedAt: formatDeliveryTime(dto.updatedAt),
    accessibilityTags: [],
    skills: [],
    educationSummary: normalizeDeliveryHighestEducation(resumeSummary.highestEducation),
    workSummary: normalizeDeliveryWorkYears(resumeSummary.workYears),
    contactVisibilityNote: '联系方式按 API 授权脱敏展示。',
    latestNote: '真实状态历史待详情接口返回后展示。',
    statusNote: getDeliveryStatusNote(rawStatus),
  };
}

function fromEnterpriseApplicationDetailDto(dto: DeliveryApiDetailDto): DeliveryRecord {
  const record = fromEnterpriseApplicationListItemDto(dto);
  const snapshot = dto.resumeSnapshot;
  const basicInfo = snapshot?.basicInfo;
  const disabilityInfo = snapshot?.disabilityInfo;
  const expectation = snapshot?.jobExpectations?.[0];
  const experienceSummary = snapshot?.experienceSummary;
  const educationSummary = formatEducationSummary(experienceSummary?.educationExperiences);
  const workSummary = formatWorkSummary(experienceSummary?.workExperiences);
  const latestHistory = dto.statusHistory?.[dto.statusHistory.length - 1];

  return {
    ...record,
    candidateName: snapshot?.name ?? basicInfo?.name ?? record.candidateName,
    maskedMobile: snapshot?.mobileMasked ?? basicInfo?.mobileMasked ?? record.maskedMobile,
    city: expectation?.cities?.join(' ') || record.city,
    resumeEducation: normalizeDeliveryHighestEducation(basicInfo?.highestEducation) ?? record.resumeEducation,
    resumeExperience: normalizeDeliveryWorkYears(basicInfo?.workYears) ?? record.resumeExperience,
    disabilityInfo: [disabilityInfo?.disabilityType, disabilityInfo?.disabilityLevel].filter(Boolean).join(' / ') || '未填写',
    certificationStatus: disabilityInfo?.disabilityAuthStatus ?? '未填写',
    expectedPosition: expectation?.title ?? record.expectedPosition,
    expectedCity: expectation?.cities?.join('、') || record.expectedCity,
    expectedSalary: expectation?.salaryExpectation ?? record.expectedSalary,
    accessibilityTags: snapshot?.accessibilityTags ?? [],
    skills: experienceSummary?.skills ?? [],
    educationSummary,
    workSummary,
    contactVisibilityNote: '联系方式按 API 授权脱敏展示；身份证号、残疾证号不进入企业端 view model。',
    latestNote: latestHistory?.remark ?? '暂无最新备注。',
    statusNote: getDeliveryStatusNote(dto.status ?? ApplicationStatus.Submitted),
  };
}

function fromEnterpriseApplicationActionResultDto(dto: EnterpriseApplicationActionResultDto): DeliveryRecord {
  const detail = fromEnterpriseApplicationDetailDto(dto);
  if (!dto.interview) {
    return detail;
  }

  return {
    ...detail,
    interviewStatus: dto.interview.status,
    interviewState: getDeliveryInterviewStateForDisplay(detail.status, dto.interview.status),
  };
}

function resolveDeliveryAvailableActions(
  status: DeliveryStatus,
  availableActions: EnterpriseApplicationAvailableActionDto[] | undefined,
): Record<DeliveryActionType, DeliveryActionState> {
  if (!availableActions?.length) {
    return getDeliveryActionAvailability(status);
  }

  const fallback = getDeliveryActionAvailability(status);
  const normalized = createDisabledDeliveryActions(fallback);

  for (const action of availableActions) {
    const actionType = normalizeDeliveryActionType(action.action);
    if (!actionType) {
      continue;
    }

    normalized[actionType] = action.enabled
      ? { enabled: true }
      : { enabled: false, reason: action.disabledReason ?? fallback[actionType].reason };
  }

  return normalized;
}

function normalizeDeliveryActionType(value: string | undefined): DeliveryActionType | undefined {
  switch (value) {
    case 'mark_suitable':
    case 'mark_not_suitable':
    case 'invite_interview':
      return value;
    default:
      return undefined;
  }
}

function createDisabledDeliveryActions(
  fallback: Record<DeliveryActionType, DeliveryActionState>,
): Record<DeliveryActionType, DeliveryActionState> {
  return {
    mark_suitable: { enabled: false, reason: fallback.mark_suitable.reason ?? '当前状态暂不可执行该操作' },
    mark_not_suitable: { enabled: false, reason: fallback.mark_not_suitable.reason ?? '当前状态暂不可执行该操作' },
    invite_interview: { enabled: false, reason: fallback.invite_interview.reason ?? '当前状态暂不可执行该操作' },
  };
}

type MarkEnterpriseDeliveryActionRequest =
  | { remark?: string }
  | { reason?: string; remark?: string }
  | InviteEnterpriseApplicationInterviewRequestDto;

function buildDeliveryActionRequestBody(actionType: DeliveryActionType): MarkEnterpriseDeliveryActionRequest {
  switch (actionType) {
    case 'mark_suitable':
      return {};
    case 'mark_not_suitable':
      return {};
    case 'invite_interview':
      return {};
    default:
      return {};
  }
}

function matchesDeliveryQuery(record: DeliveryRecord, query: DeliveryListQuery): boolean {
  const keyword = query.keyword?.trim();
  const jobTitle = query.jobTitle?.trim();
  const candidateName = query.candidateName?.trim();
  const matchesKeyword = keyword
    ? [record.jobTitle, record.candidateName, record.expectedPosition].some((value) => value.includes(keyword))
    : true;
  const matchesJob = jobTitle ? record.jobTitle.includes(jobTitle) : true;
  const matchesCandidate = candidateName ? record.candidateName.includes(candidateName) : true;
  const matchesStatus = query.status && query.status !== 'all' ? record.status === query.status : true;
  const matchesExperience = query.resumeExperience && query.resumeExperience !== 'all'
    ? record.resumeExperience === query.resumeExperience
    : true;
  const matchesEducation = query.resumeEducation && query.resumeEducation !== 'all'
    ? record.resumeEducation === query.resumeEducation
    : true;

  return matchesKeyword && matchesJob && matchesCandidate && matchesStatus && matchesExperience && matchesEducation;
}

function formatStatusSource(source: DeliveryApiStatusSource | undefined): string {
  return source ? statusSourceLabelMap[source] : '系统';
}

function formatEducationSummary(experiences: DeliveryApiEducationExperience[] | undefined): string {
  if (!experiences?.length) {
    return '未填写';
  }

  return experiences
    .map((item) => [item.school, item.major, item.degree].filter(Boolean).join(' · '))
    .join('；');
}

function formatWorkSummary(experiences: DeliveryApiWorkExperience[] | undefined): string {
  if (!experiences?.length) {
    return '未填写';
  }

  return experiences
    .map((item) => [item.company, item.title, item.description].filter(Boolean).join(' · '))
    .join('；');
}

function normalizeClientApiBaseUrl(value: string | undefined): string {
  if (!value) {
    return '';
  }

  const baseUrl = value.replace(/\/$/, '');
  if (baseUrl.endsWith('/api/v1')) {
    return baseUrl;
  }

  return baseUrl.endsWith('/api') ? `${baseUrl}/v1` : `${baseUrl}/api/v1`;
}

function resolveEnterpriseDeliveryApiUrl(path: string): string {
  const apiPath = path.startsWith('/') ? path : `/${path}`;
  return deliveryApiBaseUrl ? `${deliveryApiBaseUrl}${apiPath}` : `/api/v1${apiPath}`;
}

async function resolveEnterpriseDeliveryApiErrorMessage(response: Response): Promise<string> {
  try {
    const payload = await response.json() as { message?: string; error?: { message?: string } };
    return toReadableEnterpriseDeliveryApiError(
      payload.error?.message ?? payload.message ?? `投递接口请求失败：${response.status}`,
    );
  } catch {
    return `投递接口请求失败：${response.status}`;
  }
}

function toReadableEnterpriseDeliveryApiError(message: string): string {
  const normalizedMessage = message.toLowerCase();
  if (
    normalizedMessage.includes('internal server error')
    || normalizedMessage.includes('failed to fetch')
    || message.includes('500')
  ) {
    return '系统错误';
  }

  if (message.includes('scope') || message.includes('登录态')) {
    return '请重新登录';
  }

  if (message.includes('not found') || message.includes('404')) {
    return '简历不存在';
  }

  return '加载失败';
}

function formatDeliveryTime(value: string | undefined): string {
  return value?.replace('T', ' ').replace(/\.\d{3}Z$/, '') ?? '未记录';
}

function waitForMockLatency(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 120);
  });
}
