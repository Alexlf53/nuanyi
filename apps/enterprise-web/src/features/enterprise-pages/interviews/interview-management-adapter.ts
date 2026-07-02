import {
  InterviewStatus,
  type InterviewActionRequestDto,
  type InterviewActionResultDto,
  interviewStatusLabelMap,
  interviewStatusMeta,
  type EnterpriseInterviewDetailDto,
  type EnterpriseInterviewListItemDto,
  type EnterpriseSession,
  type InterviewStatusHistoryDto,
  type PageResponseDto,
  type ReinviteEnterpriseApplicationInterviewResultDto,
  type StatusTone,
} from '@nuanyi/shared-kernel';

export type InterviewMethod = 'video' | 'onsite' | 'phone';

export interface EnterpriseInterviewSessionContext {
  companyId: string;
  accountId: string;
}

export interface InterviewListQuery {
  keyword?: string;
  status?: InterviewStatus | 'all';
  method?: InterviewMethod | 'all';
}

export interface InterviewRecord {
  interviewId: string;
  candidateName: string;
  jobTitle: string;
  method: InterviewMethod;
  scheduledAt: string;
  status: InterviewStatus;
  owner: string;
  round: string;
}

export type InterviewActionKey =
  | 'wait_confirmation'
  | 'cancel_invitation'
  | 'mark_pending_interview'
  | 'mark_completed'
  | 'mark_passed'
  | 'mark_not_passed'
  | 'reinvite';

export type ExecutableInterviewActionKey = Exclude<InterviewActionKey, 'wait_confirmation'>;

export interface InterviewActionDescriptor {
  key: InterviewActionKey;
  label: string;
  disabled: boolean;
  disabledReason: string;
  type?: 'default' | 'primary';
}

export interface InterviewActionFeedback {
  actionKey: ExecutableInterviewActionKey;
  ok: boolean;
  message: string;
  actionExecuted: boolean;
  nextInterviewId?: string;
  interviewStatus?: InterviewStatus;
}

export interface InterviewReinviteFormGapPolicy {
  mode: 'minimal_api_compatible';
  summary: string;
  specPath: string;
}

export interface InterviewStatusPresentation {
  label: string;
  description: string;
  tone: StatusTone;
  tagColor: string;
  badgeStatus: 'success' | 'processing' | 'default' | 'error' | 'warning';
}

export interface InterviewSummaryMetric {
  key: 'today' | 'pending_confirmation' | 'pending_interview' | 'reinvitable';
  title: string;
  value: number;
  suffix: string;
}

export interface InterviewTimelineItem {
  key: string;
  status: InterviewStatus;
  content: string;
  occurredAt?: string;
}

export interface InterviewDetail {
  interviewId: string;
  candidateName: string;
  jobTitle: string;
  companyName: string;
  owner: string;
  interviewerName: string;
  interviewerMobile: string;
  method: InterviewMethod;
  scheduledAt: string;
  status: InterviewStatus;
  round: string;
  locationLabel: string;
  contactName: string;
  contactPhone: string;
  remark: string;
  statusDescription: string;
  latestNote: string;
  history: InterviewTimelineItem[];
}

export interface InterviewApiFieldGapPolicy {
  roundLabelFallback: string;
  ownerLabelFallback: string;
  interviewerLabelFallback: string;
  interviewerPhoneFallback: string;
  companyLabelFallback: string;
  locationLabelFallback: string;
  contactLabelFallback: string;
  contactPhoneFallback: string;
  methodFilterSource: 'adapter_post_filter';
}

interface InterviewApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  };
}

const interviewStatuses = Object.values(InterviewStatus) as InterviewStatus[];

export const interviewStatusOptions = interviewStatuses.map((status) => ({
  value: status,
  label: interviewStatusLabelMap[status],
}));

export const interviewMethodOptions: Array<{ value: InterviewMethod; label: string }> = [
  { value: 'video', label: '线上视频' },
  { value: 'onsite', label: '到店面试' },
  { value: 'phone', label: '电话沟通' },
];

const reinvitableInterviewStatuses = new Set<InterviewStatus>([
  InterviewStatus.Rejected,
  InterviewStatus.Cancelled,
  InterviewStatus.Expired,
  InterviewStatus.Passed,
  InterviewStatus.NotPassed,
]);

const interviewApiSource =
  process.env.NEXT_PUBLIC_ENTERPRISE_INTERVIEW_API_SOURCE === 'mock' ? 'mock' : 'api';

const interviewApiBaseUrl = normalizeClientApiBaseUrl(
  process.env.NEXT_PUBLIC_API_BASE_URL ?? process.env.NEXT_PUBLIC_NUANYI_API_BASE_URL,
);

const interviewActionEnabledEnvKey = 'NEXT_PUBLIC_ENTERPRISE_INTERVIEW_ACTIONS_ENABLED';
const interviewActionApiEnabled =
  process.env.NEXT_PUBLIC_ENTERPRISE_INTERVIEW_ACTIONS_ENABLED === 'true';

const enterpriseSessionHeaders = {
  companyId: 'x-enterprise-session-company-id',
  accountId: 'x-enterprise-session-account-id',
} as const;

const interviewActionEndpointMap: Record<ExecutableInterviewActionKey, string> = {
  cancel_invitation: 'cancel',
  mark_pending_interview: 'mark-pending-interview',
  mark_completed: 'complete',
  mark_passed: 'mark-passed',
  mark_not_passed: 'mark-not-passed',
  reinvite: 'reinvite',
};

const interviewActionPrepareOnlyMessageMap: Record<ExecutableInterviewActionKey, string> = {
  cancel_invitation: '取消邀约待 API 开关启用',
  mark_pending_interview: '转待面试待 API 开关启用',
  mark_completed: '标记已完成待 API 开关启用',
  mark_passed: '面试通过待 API 开关启用',
  mark_not_passed: '暂未通过待 API 开关启用',
  reinvite: '再次邀约待 API 开关启用',
};

const interviewActionRuntimeUnavailableMessageMap: Record<ExecutableInterviewActionKey, string> = {
  cancel_invitation: '取消邀约暂未接入，请稍后再试',
  mark_pending_interview: '转待面试暂未接入，请稍后再试',
  mark_completed: '标记已完成暂未接入，请稍后再试',
  mark_passed: '面试通过暂未接入，请稍后再试',
  mark_not_passed: '暂未通过暂未接入，请稍后再试',
  reinvite: '再次邀约暂未接入，请稍后再试',
};

const interviewActionSuccessMessageMap: Record<ExecutableInterviewActionKey, string> = {
  cancel_invitation: '已取消邀约',
  mark_pending_interview: '已转为待面试',
  mark_completed: '已标记为已完成',
  mark_passed: '已记录为面试通过',
  mark_not_passed: '已记录为暂未通过',
  reinvite: '已再次发起面试邀约',
};

const interviewApiFieldGapPolicy: InterviewApiFieldGapPolicy = {
  roundLabelFallback: '待补充',
  ownerLabelFallback: '企业招聘负责人',
  interviewerLabelFallback: '待补充',
  interviewerPhoneFallback: '待补充',
  companyLabelFallback: '企业信息待补充',
  locationLabelFallback: '待补充',
  contactLabelFallback: '待补充',
  contactPhoneFallback: '待补充',
  methodFilterSource: 'adapter_post_filter',
};

const interviewReinviteFormGapPolicy: InterviewReinviteFormGapPolicy = {
  mode: 'minimal_api_compatible',
  summary: '再次邀约当前走最小 API 兼容；若需重新填写面试安排，等待后续契约收口。',
  specPath: 'docs/tasks/enterprise-web/interview-reinvite-form-gap-spec.md',
};

const mockInterviewDetails: InterviewDetail[] = [
  {
    interviewId: 'interview-20260702-001',
    candidateName: '李明',
    jobTitle: '客服专员',
    companyName: '暖益科技有限公司',
    owner: '企业 HR',
    interviewerName: '张婷',
    interviewerMobile: '138****2201',
    method: 'video',
    scheduledAt: formatMockInterviewDate(0, '09:30'),
    status: InterviewStatus.PendingConfirmation,
    round: '第一轮',
    locationLabel: '腾讯会议链接待发送',
    contactName: '张婷',
    contactPhone: '138****2201',
    remark: '请提前 10 分钟进入会议，准备自我介绍和客服案例。',
    statusDescription: interviewStatusMeta[InterviewStatus.PendingConfirmation].description,
    latestNote: '邀约已发出，等待求职者确认。',
    history: [
      {
        key: 'interview-20260702-001-history-1',
        status: InterviewStatus.PendingConfirmation,
        occurredAt: formatMockInterviewDate(-1, '18:20'),
        content: '企业已发出面试邀约，等待求职者确认。',
      },
    ],
  },
  {
    interviewId: 'interview-20260702-002',
    candidateName: '王珊',
    jobTitle: '仓储文员',
    companyName: '暖益科技有限公司',
    owner: '企业管理员',
    interviewerName: '林峰',
    interviewerMobile: '139****7621',
    method: 'onsite',
    scheduledAt: formatMockInterviewDate(0, '11:00'),
    status: InterviewStatus.Accepted,
    round: '第一轮',
    locationLabel: '杭州市西湖区文三路 188 号 5 楼会议室',
    contactName: '林峰',
    contactPhone: '139****7621',
    remark: '请携带身份证明和近一年的工作经历说明。',
    statusDescription: interviewStatusMeta[InterviewStatus.Accepted].description,
    latestNote: '求职者已接受邀约，待企业确认进入待面试。',
    history: [
      {
        key: 'interview-20260702-002-history-1',
        status: InterviewStatus.PendingConfirmation,
        occurredAt: formatMockInterviewDate(-1, '16:10'),
        content: '企业已发出面试邀约。',
      },
      {
        key: 'interview-20260702-002-history-2',
        status: InterviewStatus.Accepted,
        occurredAt: formatMockInterviewDate(-1, '19:30'),
        content: '求职者已接受本轮面试邀约。',
      },
    ],
  },
  {
    interviewId: 'interview-20260702-003',
    candidateName: '赵晨',
    jobTitle: '数据录入',
    companyName: '暖益科技有限公司',
    owner: '企业 HR',
    interviewerName: '吴敏',
    interviewerMobile: '137****8452',
    method: 'video',
    scheduledAt: formatMockInterviewDate(0, '14:30'),
    status: InterviewStatus.PendingInterview,
    round: '第二轮',
    locationLabel: '飞书会议链接已发送至候选人',
    contactName: '吴敏',
    contactPhone: '137****8452',
    remark: '请准备录入准确率相关案例。',
    statusDescription: interviewStatusMeta[InterviewStatus.PendingInterview].description,
    latestNote: '候选人已接受邀约，等待面试发生。',
    history: [
      {
        key: 'interview-20260702-003-history-1',
        status: InterviewStatus.Accepted,
        occurredAt: formatMockInterviewDate(-2, '17:00'),
        content: '求职者已接受上一轮邀约。',
      },
      {
        key: 'interview-20260702-003-history-2',
        status: InterviewStatus.PendingInterview,
        occurredAt: formatMockInterviewDate(-1, '09:00'),
        content: '企业已安排本轮面试，当前状态为待面试。',
      },
    ],
  },
  {
    interviewId: 'interview-20260702-004',
    candidateName: '陈雨',
    jobTitle: '行政助理',
    companyName: '暖益科技有限公司',
    owner: '企业 HR',
    interviewerName: '蒋虹',
    interviewerMobile: '136****1028',
    method: 'phone',
    scheduledAt: formatMockInterviewDate(-1, '15:30'),
    status: InterviewStatus.Completed,
    round: '第一轮',
    locationLabel: '电话沟通',
    contactName: '蒋虹',
    contactPhone: '136****1028',
    remark: '已完成电话初筛，等待录入结果。',
    statusDescription: interviewStatusMeta[InterviewStatus.Completed].description,
    latestNote: '面试已完成，等待企业录入通过或暂未通过结果。',
    history: [
      {
        key: 'interview-20260702-004-history-1',
        status: InterviewStatus.PendingInterview,
        occurredAt: formatMockInterviewDate(-2, '09:40'),
        content: '求职者已进入待面试状态。',
      },
      {
        key: 'interview-20260702-004-history-2',
        status: InterviewStatus.Completed,
        occurredAt: formatMockInterviewDate(-1, '16:10'),
        content: '本轮面试已完成，等待录入结果。',
      },
    ],
  },
  {
    interviewId: 'interview-20260702-005',
    candidateName: '刘洋',
    jobTitle: '门店接待',
    companyName: '暖益科技有限公司',
    owner: '企业管理员',
    interviewerName: '周安',
    interviewerMobile: '135****6671',
    method: 'onsite',
    scheduledAt: formatMockInterviewDate(-1, '10:00'),
    status: InterviewStatus.Rejected,
    round: '第一轮',
    locationLabel: '宁波市鄞州区门店前台',
    contactName: '周安',
    contactPhone: '135****6671',
    remark: '候选人反馈通勤不便，已拒绝。',
    statusDescription: interviewStatusMeta[InterviewStatus.Rejected].description,
    latestNote: '候选人已拒绝当前邀约，可再次邀约。',
    history: [
      {
        key: 'interview-20260702-005-history-1',
        status: InterviewStatus.PendingConfirmation,
        occurredAt: formatMockInterviewDate(-3, '14:00'),
        content: '企业已发出面试邀约。',
      },
      {
        key: 'interview-20260702-005-history-2',
        status: InterviewStatus.Rejected,
        occurredAt: formatMockInterviewDate(-2, '11:20'),
        content: '求职者已拒绝本轮面试邀约。',
      },
    ],
  },
  {
    interviewId: 'interview-20260702-006',
    candidateName: '周敏',
    jobTitle: '电商运营',
    companyName: '暖益科技有限公司',
    owner: '企业 HR',
    interviewerName: '谢雨',
    interviewerMobile: '134****5510',
    method: 'video',
    scheduledAt: formatMockInterviewDate(-2, '16:30'),
    status: InterviewStatus.Cancelled,
    round: '第二轮',
    locationLabel: '会议链接已失效',
    contactName: '谢雨',
    contactPhone: '134****5510',
    remark: '岗位需求调整，本轮邀约已取消。',
    statusDescription: interviewStatusMeta[InterviewStatus.Cancelled].description,
    latestNote: '企业取消了本轮面试，可再次邀约。',
    history: [
      {
        key: 'interview-20260702-006-history-1',
        status: InterviewStatus.Accepted,
        occurredAt: formatMockInterviewDate(-3, '18:00'),
        content: '求职者已接受上一轮邀约。',
      },
      {
        key: 'interview-20260702-006-history-2',
        status: InterviewStatus.Cancelled,
        occurredAt: formatMockInterviewDate(-2, '12:40'),
        content: '企业已取消当前面试邀约。',
      },
    ],
  },
  {
    interviewId: 'interview-20260702-007',
    candidateName: '孙宁',
    jobTitle: '文员',
    companyName: '暖益科技有限公司',
    owner: '企业 HR',
    interviewerName: '郑莉',
    interviewerMobile: '133****4488',
    method: 'phone',
    scheduledAt: formatMockInterviewDate(-2, '13:00'),
    status: InterviewStatus.Expired,
    round: '第一轮',
    locationLabel: '电话沟通',
    contactName: '郑莉',
    contactPhone: '133****4488',
    remark: '候选人超时未确认，系统按超时展示。',
    statusDescription: interviewStatusMeta[InterviewStatus.Expired].description,
    latestNote: '候选人超时未确认，可再次邀约。',
    history: [
      {
        key: 'interview-20260702-007-history-1',
        status: InterviewStatus.PendingConfirmation,
        occurredAt: formatMockInterviewDate(-4, '15:00'),
        content: '企业已发出面试邀约。',
      },
      {
        key: 'interview-20260702-007-history-2',
        status: InterviewStatus.Expired,
        occurredAt: formatMockInterviewDate(-2, '13:00'),
        content: '求职者超时未确认，本轮面试已超时。',
      },
    ],
  },
  {
    interviewId: 'interview-20260702-008',
    candidateName: '何静',
    jobTitle: '品控专员',
    companyName: '暖益科技有限公司',
    owner: '企业管理员',
    interviewerName: '王琪',
    interviewerMobile: '132****2086',
    method: 'onsite',
    scheduledAt: formatMockInterviewDate(-3, '14:00'),
    status: InterviewStatus.Passed,
    round: '第三轮',
    locationLabel: '滨江区研发楼 3 楼',
    contactName: '王琪',
    contactPhone: '132****2086',
    remark: '已进入拟录用评估阶段。',
    statusDescription: interviewStatusMeta[InterviewStatus.Passed].description,
    latestNote: '面试结果为通过，可再次邀约下一轮。',
    history: [
      {
        key: 'interview-20260702-008-history-1',
        status: InterviewStatus.Completed,
        occurredAt: formatMockInterviewDate(-4, '17:10'),
        content: '本轮面试已完成。',
      },
      {
        key: 'interview-20260702-008-history-2',
        status: InterviewStatus.Passed,
        occurredAt: formatMockInterviewDate(-3, '18:30'),
        content: '企业已记录本轮面试通过。',
      },
    ],
  },
  {
    interviewId: 'interview-20260702-009',
    candidateName: '顾帆',
    jobTitle: '订单处理',
    companyName: '暖益科技有限公司',
    owner: '企业 HR',
    interviewerName: '宋怡',
    interviewerMobile: '131****7599',
    method: 'video',
    scheduledAt: formatMockInterviewDate(-3, '09:00'),
    status: InterviewStatus.NotPassed,
    round: '第二轮',
    locationLabel: '腾讯会议链接已关闭',
    contactName: '宋怡',
    contactPhone: '131****7599',
    remark: '本轮匹配度不足，暂未通过。',
    statusDescription: interviewStatusMeta[InterviewStatus.NotPassed].description,
    latestNote: '面试结果为暂未通过，可再次邀约。',
    history: [
      {
        key: 'interview-20260702-009-history-1',
        status: InterviewStatus.Completed,
        occurredAt: formatMockInterviewDate(-4, '11:10'),
        content: '本轮面试已完成。',
      },
      {
        key: 'interview-20260702-009-history-2',
        status: InterviewStatus.NotPassed,
        occurredAt: formatMockInterviewDate(-3, '10:00'),
        content: '企业已记录本轮面试暂未通过。',
      },
    ],
  },
];

export const interviewRecentTimelineItems: InterviewTimelineItem[] = [
  {
    key: 'timeline-1',
    status: InterviewStatus.PendingConfirmation,
    content: '李明的面试邀约已发出，当前状态为待确认。',
    occurredAt: formatMockInterviewDate(-1, '18:20'),
  },
  {
    key: 'timeline-2',
    status: InterviewStatus.PendingInterview,
    content: '赵晨已接受面试邀约，当前状态为待面试。',
    occurredAt: formatMockInterviewDate(-1, '09:00'),
  },
  {
    key: 'timeline-3',
    status: InterviewStatus.Completed,
    content: '陈雨本轮面试已完成，等待录入面试结果。',
    occurredAt: formatMockInterviewDate(-1, '16:10'),
  },
];

export function createEnterpriseInterviewSessionContext(
  session: EnterpriseSession,
): EnterpriseInterviewSessionContext {
  return {
    companyId: session.company.id,
    accountId: session.account.id,
  };
}

export async function listInterviewRecords(
  query: InterviewListQuery = {},
  sessionContext?: EnterpriseInterviewSessionContext,
): Promise<InterviewRecord[]> {
  if (interviewApiSource === 'api') {
    ensureEnterpriseInterviewSessionContext(sessionContext);
    return listInterviewRecordsFromApi(query, sessionContext);
  }

  await waitForMockLatency();

  return mockInterviewDetails
    .map(toInterviewRecord)
    .filter((record) => matchesInterviewQuery(record, query));
}

export async function getInterviewDetail(
  interviewId: string,
  sessionContext?: EnterpriseInterviewSessionContext,
): Promise<InterviewDetail> {
  if (interviewApiSource === 'api') {
    ensureEnterpriseInterviewSessionContext(sessionContext);
    const detail = await requestEnterpriseInterviewApi<EnterpriseInterviewDetailDto>(
      `/enterprise/interviews/${interviewId}`,
      {
        method: 'GET',
        cache: 'no-store',
        sessionContext,
      },
    );
    return fromEnterpriseInterviewDetailDto(detail);
  }

  await waitForMockLatency();

  const detail = mockInterviewDetails.find((item) => item.interviewId === interviewId);
  if (!detail) {
    throw new Error('面试详情不存在');
  }

  return detail;
}

export function mapEnterpriseInterviewDtoForTypecheck(dto: EnterpriseInterviewDetailDto): InterviewDetail {
  return fromEnterpriseInterviewDetailDto(dto);
}

export function getInterviewReadSource(): 'api' | 'mock' {
  return interviewApiSource;
}

export function getInterviewApiFieldGapPolicy(): InterviewApiFieldGapPolicy {
  return interviewApiFieldGapPolicy;
}

export function getInterviewReinviteFormGapPolicy(): InterviewReinviteFormGapPolicy {
  return interviewReinviteFormGapPolicy;
}

export function getInterviewStatusPresentation(status: InterviewStatus): InterviewStatusPresentation {
  const meta = interviewStatusMeta[status];
  return {
    label: meta.label,
    description: meta.description,
    tone: meta.tone,
    tagColor: toAntdTagColor(meta.tone),
    badgeStatus: toAntdBadgeStatus(meta.tone),
  };
}

export function getInterviewMethodLabel(method: InterviewMethod): string {
  return interviewMethodOptions.find((item) => item.value === method)?.label ?? '未知方式';
}

export function getInterviewActionDescriptors(status: InterviewStatus): InterviewActionDescriptor[] {
  switch (status) {
    case InterviewStatus.PendingConfirmation:
      return [
        {
          key: 'wait_confirmation',
          label: '等待确认',
          disabled: true,
          disabledReason: '等待求职者确认',
        },
        {
          key: 'cancel_invitation',
          label: '取消邀约',
          disabled: false,
          disabledReason: '',
        },
      ];
    case InterviewStatus.Accepted:
      return [
        {
          key: 'mark_pending_interview',
          label: '转待面试',
          disabled: false,
          disabledReason: '',
          type: 'primary',
        },
      ];
    case InterviewStatus.PendingInterview:
      return [
        {
          key: 'mark_completed',
          label: '标记已完成',
          disabled: false,
          disabledReason: '',
          type: 'primary',
        },
      ];
    case InterviewStatus.Completed:
      return [
        {
          key: 'mark_passed',
          label: '面试通过',
          disabled: false,
          disabledReason: '',
          type: 'primary',
        },
        {
          key: 'mark_not_passed',
          label: '暂未通过',
          disabled: false,
          disabledReason: '',
        },
      ];
    default:
      if (isReinvitableInterviewStatus(status)) {
        return [
          {
            key: 'reinvite',
            label: '再次邀约',
            disabled: false,
            disabledReason: '',
            type: 'primary',
          },
        ];
      }

      return [];
  }
}

export function getInterviewSummaryMetrics(records: InterviewRecord[]): InterviewSummaryMetric[] {
  return [
    {
      key: 'today',
      title: '今日面试',
      value: records.filter((record) => isInterviewScheduledToday(record.scheduledAt)).length,
      suffix: '场',
    },
    {
      key: 'pending_confirmation',
      title: '待确认',
      value: records.filter((record) => record.status === InterviewStatus.PendingConfirmation).length,
      suffix: '场',
    },
    {
      key: 'pending_interview',
      title: '待面试',
      value: records.filter((record) => record.status === InterviewStatus.PendingInterview).length,
      suffix: '场',
    },
    {
      key: 'reinvitable',
      title: '可再次邀约',
      value: records.filter((record) => isReinvitableInterviewStatus(record.status)).length,
      suffix: '场',
    },
  ];
}

export function getTodayInterviewAgenda(records: InterviewRecord[]): InterviewRecord[] {
  return records.filter((record) => isInterviewScheduledToday(record.scheduledAt)).slice(0, 3);
}

export function isReinvitableInterviewStatus(status: InterviewStatus): boolean {
  return reinvitableInterviewStatuses.has(status);
}

export function isExecutableInterviewActionKey(actionKey: InterviewActionKey): actionKey is ExecutableInterviewActionKey {
  return actionKey !== 'wait_confirmation';
}

export function getInterviewActionRequestPath(
  interviewId: string,
  actionKey: ExecutableInterviewActionKey,
): string {
  return `/enterprise/interviews/${interviewId}/actions/${interviewActionEndpointMap[actionKey]}`;
}

export function buildInterviewActionRequest(
  interviewId: string,
  actionKey: ExecutableInterviewActionKey,
): {
  path: string;
  method: 'POST';
  body: InterviewActionRequestDto;
} {
  return {
    path: getInterviewActionRequestPath(interviewId, actionKey),
    method: 'POST',
    body: buildInterviewActionRequestBody(actionKey),
  };
}

export function getInterviewActionExecutionReadiness(): {
  apiMode: boolean;
  actionApiEnabled: boolean;
  canExecute: boolean;
  envKey: string;
} {
  return {
    apiMode: interviewApiSource === 'api',
    actionApiEnabled: interviewActionApiEnabled,
    canExecute: interviewApiSource === 'api' && interviewActionApiEnabled,
    envKey: interviewActionEnabledEnvKey,
  };
}

export async function executeEnterpriseInterviewAction(
  interview: Pick<InterviewRecord, 'interviewId' | 'status'>,
  actionKey: ExecutableInterviewActionKey,
  sessionContext?: EnterpriseInterviewSessionContext,
): Promise<InterviewActionFeedback> {
  const actionDescriptor = getInterviewActionDescriptors(interview.status).find((item) => item.key === actionKey);
  if (!actionDescriptor) {
    return {
      actionKey,
      ok: false,
      actionExecuted: false,
      message: '当前状态暂不可执行该操作',
    };
  }

  if (actionDescriptor.disabled) {
    return {
      actionKey,
      ok: false,
      actionExecuted: false,
      message: actionDescriptor.disabledReason || '当前状态暂不可执行该操作',
    };
  }

  if (interviewApiSource !== 'api') {
    await waitForMockLatency();
    return {
      actionKey,
      ok: false,
      actionExecuted: false,
      message: interviewActionPrepareOnlyMessageMap[actionKey],
    };
  }

  if (!interviewActionApiEnabled) {
    return {
      actionKey,
      ok: false,
      actionExecuted: false,
      message: `${interviewActionRuntimeUnavailableMessageMap[actionKey]}（需开启 ${interviewActionEnabledEnvKey}）`,
    };
  }

  try {
    ensureEnterpriseInterviewSessionContext(sessionContext);
    const request = buildInterviewActionRequest(interview.interviewId, actionKey);
    const result = actionKey === 'reinvite'
      ? await requestEnterpriseInterviewApi<ReinviteEnterpriseApplicationInterviewResultDto>(request.path, {
        method: request.method,
        body: JSON.stringify(request.body),
        cache: 'no-store',
        sessionContext,
      })
      : await requestEnterpriseInterviewApi<InterviewActionResultDto>(request.path, {
        method: request.method,
        body: JSON.stringify(request.body),
        cache: 'no-store',
        sessionContext,
      });

    const nextInterview = resolveInterviewActionResult(result);

    return {
      actionKey,
      ok: true,
      actionExecuted: true,
      message: interviewActionSuccessMessageMap[actionKey],
      nextInterviewId: nextInterview.interviewId,
      interviewStatus: nextInterview.status,
    };
  } catch (error) {
    return {
      actionKey,
      ok: false,
      actionExecuted: false,
      message: error instanceof Error ? toReadableEnterpriseInterviewActionError(error.message) : '操作失败',
    };
  }
}

function ensureEnterpriseInterviewSessionContext(
  sessionContext: EnterpriseInterviewSessionContext | undefined,
): asserts sessionContext is EnterpriseInterviewSessionContext {
  if (!sessionContext?.companyId || !sessionContext.accountId) {
    throw new Error('企业登录态失效，请重新登录后再查看面试');
  }
}

async function listInterviewRecordsFromApi(
  query: InterviewListQuery,
  sessionContext: EnterpriseInterviewSessionContext,
): Promise<InterviewRecord[]> {
  const queryParams = buildEnterpriseInterviewApiListQuery(query);
  const data = await requestEnterpriseInterviewApi<PageResponseDto<EnterpriseInterviewListItemDto>>(
    `/enterprise/interviews?${queryParams.toString()}`,
    {
      method: 'GET',
      cache: 'no-store',
      sessionContext,
    },
  );

  return data.items
    .map(fromEnterpriseInterviewListItemDto)
    .filter((record) => matchesInterviewQuery(record, query));
}

export function buildEnterpriseInterviewApiListQuery(query: InterviewListQuery): URLSearchParams {
  const queryParams = new URLSearchParams({
    page: '1',
    pageSize: '50',
    _: String(Date.now()),
  });

  appendTrimmedQueryParam(queryParams, 'keyword', query.keyword);
  appendSelectQueryParam(queryParams, 'status', query.status);

  return queryParams;
}

async function requestEnterpriseInterviewApi<T>(
  path: string,
  init: RequestInit & { sessionContext: EnterpriseInterviewSessionContext },
): Promise<T> {
  const { sessionContext, ...requestInit } = init;
  const response = await fetch(resolveEnterpriseInterviewApiUrl(path), {
    ...requestInit,
    headers: {
      'content-type': 'application/json',
      [enterpriseSessionHeaders.companyId]: sessionContext.companyId,
      [enterpriseSessionHeaders.accountId]: sessionContext.accountId,
      ...requestInit.headers,
    },
  });

  if (!response.ok) {
    throw new Error(await resolveEnterpriseInterviewApiErrorMessage(response));
  }

  const payload = await response.json() as InterviewApiResponse<T>;
  if (!payload.success) {
    throw new Error(toReadableEnterpriseInterviewApiError(payload.error?.message ?? '面试接口返回失败'));
  }
  if (payload.data === undefined) {
    throw new Error('面试接口缺少 data 字段');
  }

  return payload.data;
}

function fromEnterpriseInterviewListItemDto(dto: EnterpriseInterviewListItemDto): InterviewRecord {
  const interviewId = dto.interviewId;
  if (!interviewId) {
    throw new Error('面试接口缺少 interviewId');
  }

  const detail = getMockInterviewDetail(interviewId);
  return {
    interviewId,
    candidateName: dto.candidate?.name ?? detail?.candidateName ?? '未命名求职者',
    jobTitle: dto.job?.title ?? detail?.jobTitle ?? '未命名职位',
    method: normalizeInterviewMethod(dto.contactMethod ?? detail?.method),
    scheduledAt: formatInterviewDateTime(dto.scheduledAt ?? detail?.scheduledAt),
    status: dto.status,
    owner: detail?.owner ?? interviewApiFieldGapPolicy.ownerLabelFallback,
    round: detail?.round ?? interviewApiFieldGapPolicy.roundLabelFallback,
  };
}

function fromEnterpriseInterviewDetailDto(dto: EnterpriseInterviewDetailDto): InterviewDetail {
  const interviewId = dto.interviewId;
  if (!interviewId) {
    throw new Error('面试详情接口缺少 interviewId');
  }

  const detail = getMockInterviewDetail(interviewId);
  const latestHistory = dto.statusHistory.at(-1);

  return {
    interviewId,
    candidateName: dto.candidate?.name ?? detail?.candidateName ?? '未命名求职者',
    jobTitle: dto.job?.title ?? detail?.jobTitle ?? '未命名职位',
    companyName: dto.company?.companyName ?? detail?.companyName ?? interviewApiFieldGapPolicy.companyLabelFallback,
    owner: detail?.owner ?? interviewApiFieldGapPolicy.ownerLabelFallback,
    interviewerName: dto.contactName
      ?? detail?.interviewerName
      ?? detail?.contactName
      ?? interviewApiFieldGapPolicy.interviewerLabelFallback,
    interviewerMobile: dto.contactPhone
      ?? detail?.interviewerMobile
      ?? detail?.contactPhone
      ?? interviewApiFieldGapPolicy.interviewerPhoneFallback,
    method: normalizeInterviewMethod(dto.contactMethod ?? detail?.method),
    scheduledAt: formatInterviewDateTime(dto.scheduledAt ?? detail?.scheduledAt),
    status: dto.status,
    round: detail?.round ?? interviewApiFieldGapPolicy.roundLabelFallback,
    locationLabel: dto.addressOrLink ?? detail?.locationLabel ?? interviewApiFieldGapPolicy.locationLabelFallback,
    contactName: dto.contactName ?? detail?.contactName ?? interviewApiFieldGapPolicy.contactLabelFallback,
    contactPhone: dto.contactPhone ?? detail?.contactPhone ?? interviewApiFieldGapPolicy.contactPhoneFallback,
    remark: dto.remark ?? detail?.remark ?? '暂无备注',
    statusDescription: interviewStatusMeta[dto.status].description,
    latestNote: latestHistory?.remark ?? detail?.latestNote ?? '暂无最近动态',
    history: dto.statusHistory?.length
      ? dto.statusHistory.map(fromInterviewStatusHistoryDto)
      : (detail?.history ?? []),
  };
}

function fromInterviewStatusHistoryDto(history: InterviewStatusHistoryDto): InterviewTimelineItem {
  return {
    key: history.historyId,
    status: history.toStatus,
    occurredAt: formatInterviewDateTime(history.createdAt),
    content: history.remark?.trim() || buildInterviewHistoryContent(history.toStatus),
  };
}

function buildInterviewHistoryContent(status: InterviewStatus): string {
  return `面试状态更新为${interviewStatusLabelMap[status]}。`;
}

function matchesInterviewQuery(record: InterviewRecord, query: InterviewListQuery): boolean {
  const keyword = query.keyword?.trim();
  const matchesKeyword = keyword
    ? [record.candidateName, record.jobTitle, record.owner].some((value) => value.includes(keyword))
    : true;
  const matchesStatus = query.status && query.status !== 'all' ? record.status === query.status : true;
  const matchesMethod = query.method && query.method !== 'all' ? record.method === query.method : true;

  return matchesKeyword && matchesStatus && matchesMethod;
}

function resolveInterviewActionResult(
  result: InterviewActionResultDto | ReinviteEnterpriseApplicationInterviewResultDto,
) {
  return 'previousInterview' in result ? result.interview : result.interview;
}

function buildInterviewActionRequestBody(actionKey: ExecutableInterviewActionKey): InterviewActionRequestDto {
  switch (actionKey) {
    case 'cancel_invitation':
    case 'mark_pending_interview':
    case 'mark_completed':
    case 'mark_passed':
    case 'mark_not_passed':
    case 'reinvite':
      return {};
    default:
      return {};
  }
}

function toInterviewRecord(detail: InterviewDetail): InterviewRecord {
  return {
    interviewId: detail.interviewId,
    candidateName: detail.candidateName,
    jobTitle: detail.jobTitle,
    method: detail.method,
    scheduledAt: detail.scheduledAt,
    status: detail.status,
    owner: detail.owner,
    round: detail.round,
  };
}

function getMockInterviewDetail(interviewId: string): InterviewDetail | undefined {
  return mockInterviewDetails.find((item) => item.interviewId === interviewId);
}

function normalizeInterviewMethod(value: string | InterviewMethod | undefined): InterviewMethod {
  switch (value) {
    case 'online':
    case 'video':
      return 'video';
    case 'onsite':
      return 'onsite';
    case 'phone':
      return 'phone';
    default:
      return 'video';
  }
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

function toAntdTagColor(tone: StatusTone): string {
  const colorMap: Record<StatusTone, string> = {
    default: 'default',
    info: 'processing',
    success: 'success',
    warning: 'warning',
    danger: 'error',
    muted: 'default',
  };

  return colorMap[tone];
}

function toAntdBadgeStatus(
  tone: StatusTone,
): 'success' | 'processing' | 'default' | 'error' | 'warning' {
  const statusMap: Record<StatusTone, 'success' | 'processing' | 'default' | 'error' | 'warning'> = {
    default: 'default',
    info: 'processing',
    success: 'success',
    warning: 'warning',
    danger: 'error',
    muted: 'default',
  };

  return statusMap[tone];
}

function isInterviewScheduledToday(scheduledAt: string): boolean {
  return scheduledAt.startsWith(getCurrentLocalDate());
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

function resolveEnterpriseInterviewApiUrl(path: string): string {
  const apiPath = path.startsWith('/') ? path : `/${path}`;
  return interviewApiBaseUrl ? `${interviewApiBaseUrl}${apiPath}` : `/api/v1${apiPath}`;
}

async function resolveEnterpriseInterviewApiErrorMessage(response: Response): Promise<string> {
  try {
    const payload = await response.json() as { message?: string; error?: { message?: string } };
    return toReadableEnterpriseInterviewApiError(
      payload.error?.message ?? payload.message ?? `面试接口请求失败：${response.status}`,
    );
  } catch {
    return `面试接口请求失败：${response.status}`;
  }
}

function toReadableEnterpriseInterviewApiError(message: string): string {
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
    return '面试不存在';
  }

  return '加载失败';
}

function toReadableEnterpriseInterviewActionError(message: string): string {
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
    return '面试不存在';
  }

  if (message.includes('transition is not available') || message.includes('reinvite is not available')) {
    return '当前状态暂不可执行该操作';
  }

  if (message.includes('Invalid interview status')) {
    return '面试状态异常，请刷新后重试';
  }

  return '操作失败';
}

function formatInterviewDateTime(value: string | undefined): string {
  if (!value) {
    return '待安排';
  }

  return value.replace('T', ' ').replace(/\.\d{3}Z$/, '');
}

function formatMockInterviewDate(dayOffset: number, time: string): string {
  const date = new Date();
  date.setDate(date.getDate() + dayOffset);
  return `${formatDate(date)} ${time}`;
}

function getCurrentLocalDate(): string {
  return formatDate(new Date());
}

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function waitForMockLatency(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 120);
  });
}
