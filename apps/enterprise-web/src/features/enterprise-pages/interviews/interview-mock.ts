import { InterviewStatus, interviewStatusMeta } from '@nuanyi/shared-kernel';

import type {
  InterviewDetail,
  InterviewListQuery,
  InterviewRecord,
  InterviewTimelineItem,
} from './interview-contract';

export const mockInterviewDetails: InterviewDetail[] = [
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

export async function listMockInterviewRecords(
  query: InterviewListQuery = {},
  matchesInterviewQuery: (record: InterviewRecord, query: InterviewListQuery) => boolean,
): Promise<InterviewRecord[]> {
  await waitForMockLatency();

  return mockInterviewDetails
    .map(toInterviewRecord)
    .filter((record) => matchesInterviewQuery(record, query));
}

export async function getMockInterviewDetail(interviewId: string): Promise<InterviewDetail> {
  await waitForMockLatency();

  const detail = findMockInterviewDetail(interviewId);
  if (!detail) {
    throw new Error('面试详情不存在');
  }

  return detail;
}

export function findMockInterviewDetail(interviewId: string): InterviewDetail | undefined {
  return mockInterviewDetails.find((item) => item.interviewId === interviewId);
}

export function toInterviewRecord(detail: InterviewDetail): InterviewRecord {
  return {
    interviewId: detail.interviewId,
    candidateName: detail.candidateName,
    jobTitle: detail.jobTitle,
    method: detail.method,
    scheduledAt: detail.scheduledAt,
    locationSummary: detail.locationLabel,
    status: detail.status,
    latestActionSummary: detail.latestNote,
    owner: detail.owner,
    round: detail.round,
  };
}

export function waitForMockLatency(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 120);
  });
}

function formatMockInterviewDate(dayOffset: number, time: string): string {
  const date = new Date();
  date.setDate(date.getDate() + dayOffset);
  return `${formatDate(date)} ${time}`;
}

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
