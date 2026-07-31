import { ApplicationStatus } from '@nuanyi/shared-kernel';

import type {
  DeliveryInterviewInviteFormValues,
  DeliveryListQuery,
  DeliveryListResult,
  DeliveryRecord,
} from './delivery-contract';
import { getDeliveryActionAvailability } from './delivery-policy';
import { upsertMockInterviewFromInvitation } from '../interviews/interview-mock';

export const mockDeliveryRecords: DeliveryRecord[] = [
  {
    deliveryId: 'delivery-20260701-001',
    candidateId: 'user-20260701-001',
    candidateName: '李明',
    mobile: '13812346021',
    maskedMobile: '138****6021',
    gender: '男',
    wechat: 'liming_hr',
    birthMonth: '1997-04',
    city: '浙江 杭州 西湖区',
    resumeEducation: '大专',
    resumeExperience: '1-3年',
    disabilityInfo: '听力残疾 / 四级',
    disabilityType: '听力残疾',
    disabilityLevel: '四级',
    certificationStatus: '残疾证审核通过',
    expectedPosition: '客服专员',
    expectedCity: '杭州',
    expectedSalary: '6000 - 8000 元/月',
    expectedIndustries: ['互联网/软件/信息技术'],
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
    contactVisibilityNote: '已投递到本企业职位，当前按投递授权展示手机号；不展示敏感证件信息。',
    latestNote: '新投递，等待企业查看在线简历快照。',
    statusHistorySummary: [],
    attachments: [],
  },
  {
    deliveryId: 'delivery-20260701-002',
    candidateId: 'user-20260701-002',
    candidateName: '王珊',
    mobile: '13966221186',
    maskedMobile: '139****1186',
    gender: '女',
    wechat: 'wangshan_work',
    birthMonth: '1994-09',
    city: '江苏 苏州 工业园区',
    resumeEducation: '本科',
    resumeExperience: '3-5年',
    disabilityInfo: '肢体残疾 / 三级',
    disabilityType: '肢体残疾',
    disabilityLevel: '三级',
    certificationStatus: '残疾证审核通过',
    expectedPosition: '仓储文员',
    expectedCity: '苏州',
    expectedSalary: '7000 - 9000 元/月',
    expectedIndustries: ['物流/仓储'],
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
    contactVisibilityNote: '已投递到本企业职位，当前按投递授权展示手机号；不展示敏感证件信息。',
    latestNote: '企业已查看，尚未给出反馈。',
    statusHistorySummary: [],
    attachments: [],
  },
  {
    deliveryId: 'delivery-20260630-003',
    candidateId: 'user-20260630-003',
    candidateName: '赵晨',
    mobile: '13700009048',
    maskedMobile: '137****9048',
    gender: '男',
    wechat: 'zhaochen_data',
    birthMonth: '1999-11',
    city: '上海 浦东新区',
    resumeEducation: '中专/中技',
    resumeExperience: '1年以内',
    disabilityInfo: '视力残疾 / 四级',
    disabilityType: '视力残疾',
    disabilityLevel: '四级',
    certificationStatus: '残疾证审核通过',
    expectedPosition: '数据录入',
    expectedCity: '上海',
    expectedSalary: '5000 - 6500 元/月',
    expectedIndustries: ['互联网/软件/信息技术'],
    jobTitle: '数据录入',
    jobCity: '上海 浦东新区',
    jobSalary: '5000 - 7000 元/月',
    status: ApplicationStatus.NotSuitable,
    availableActions: getDeliveryActionAvailability(ApplicationStatus.NotSuitable),
    statusSource: '企业',
    owner: '企业管理员',
    submittedAt: '2026-06-30 11:21:45',
    updatedAt: '2026-06-30 18:08:30',
    accessibilityTags: ['读屏友好', '可远程'],
    skills: ['文字录入', '表格整理', '基础校对'],
    educationSummary: '上海信息技术学校 · 计算机应用 · 中专',
    workSummary: '短期数据录入项目经验，熟悉基础办公软件。',
    contactVisibilityNote: '已投递到本企业职位，当前按 DTO 能力仅能展示脱敏手机号；不展示敏感证件信息。',
    latestNote: '企业已完成评估，当前标记为暂不合适。',
    statusHistorySummary: [],
    attachments: [],
  },
  {
    deliveryId: 'delivery-20260629-004',
    candidateId: 'user-20260629-004',
    candidateName: '陈雨',
    mobile: '13688777720',
    maskedMobile: '136****7720',
    gender: '女',
    wechat: 'chenyu_admin',
    birthMonth: '1996-02',
    city: '江苏 南京 建邺区',
    resumeEducation: '大专',
    resumeExperience: '3-5年',
    disabilityInfo: '言语残疾 / 四级',
    disabilityType: '言语残疾',
    disabilityLevel: '四级',
    certificationStatus: '残疾证审核通过',
    expectedPosition: '行政助理',
    expectedCity: '南京',
    expectedSalary: '5500 - 7500 元/月',
    expectedIndustries: ['专业服务'],
    jobTitle: '行政助理',
    jobCity: '江苏 南京 建邺区',
    jobSalary: '6000 - 7500 元/月',
    status: ApplicationStatus.Viewed,
    availableActions: getDeliveryActionAvailability(ApplicationStatus.Viewed),
    statusSource: '企业',
    owner: '企业 HR',
    submittedAt: '2026-06-29 15:03:14',
    updatedAt: '2026-06-30 14:22:09',
    accessibilityTags: ['文字沟通', '弹性通勤'],
    skills: ['行政接待', '档案管理', '会议支持'],
    educationSummary: '南京城市职业学院 · 行政管理 · 大专',
    workSummary: '3 年行政助理经验，能独立维护会议室和办公物资台账。',
    attachmentResumeName: '陈雨-行政助理.pdf',
    contactVisibilityNote: '已投递到本企业职位，当前按投递授权展示手机号；不展示敏感证件信息。',
    latestNote: '企业已查看，等待进一步处理。',
    statusHistorySummary: [],
    attachments: [],
  },
  {
    deliveryId: 'delivery-20260628-005',
    candidateId: 'user-20260628-005',
    candidateName: '刘洋',
    mobile: '13555333197',
    maskedMobile: '135****3197',
    gender: '男',
    wechat: 'liuyang_store',
    birthMonth: '1991-08',
    city: '浙江 宁波 鄞州区',
    resumeEducation: '大专',
    resumeExperience: '5-10年',
    disabilityInfo: '肢体残疾 / 四级',
    disabilityType: '肢体残疾',
    disabilityLevel: '四级',
    certificationStatus: '残疾证审核通过',
    expectedPosition: '门店接待',
    expectedCity: '宁波',
    expectedSalary: '面议',
    expectedIndustries: ['零售/批发'],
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
    contactVisibilityNote: '已投递到本企业职位，当前按 DTO 能力仅能展示脱敏手机号。',
    latestNote: '企业已反馈不合适，后续真实流程需写入状态历史。',
    statusHistorySummary: [],
    attachments: [],
  },
];

export async function listMockDeliveries(query: DeliveryListQuery = {}): Promise<DeliveryListResult> {
  await waitForMockLatency();

  const items = mockDeliveryRecords.filter((record) => matchesDeliveryQuery(record, query));
  const page = query.page ?? 1;
  const pageSize = query.pageSize ?? 50;
  const offset = (page - 1) * pageSize;
  return {
    items: items.slice(offset, offset + pageSize),
    total: items.length,
    page,
    pageSize,
  };
}

export async function getMockDeliveryRecord(deliveryId: string): Promise<DeliveryRecord> {
  await waitForMockLatency();

  const record = mockDeliveryRecords.find((item) => item.deliveryId === deliveryId);
  if (!record) {
    throw new Error('简历记录不存在');
  }

  return record;
}

export async function inviteMockDeliveryToInterview(
  deliveryId: string,
  formValues: DeliveryInterviewInviteFormValues,
): Promise<DeliveryRecord> {
  await waitForMockLatency();

  const record = mockDeliveryRecords.find((item) => item.deliveryId === deliveryId);
  if (!record) {
    throw new Error('简历记录不存在');
  }

  record.status = ApplicationStatus.InterviewInvited;
  record.interviewState = {
    label: '待求职者确认',
    source: 'interview',
  };
  record.availableActions = getDeliveryActionAvailability(ApplicationStatus.InterviewInvited);
  record.updatedAt = formatMockNow();
  record.latestNote = formValues.remark?.trim() || '企业已发起面试邀约。';
  record.latestInterviewRemark = formValues.remark?.trim() || '企业已发起面试邀约。';
  upsertMockInterviewFromInvitation({
    deliveryId: record.deliveryId,
    candidateName: record.candidateName,
    jobTitle: record.jobTitle,
    interviewerName: formValues.contactName?.trim() || record.owner,
    interviewerMobile: formValues.contactMobile?.trim() || record.maskedMobile,
    method: formValues.interviewMethod === 'online' ? 'video' : formValues.interviewMethod,
    scheduledAt: formatInterviewSchedule(formValues.interviewTime),
    locationLabel: formValues.interviewAddress,
    remark: formValues.remark,
  });

  return record;
}

export function waitForMockLatency(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 120);
  });
}

function formatMockNow(): string {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

function formatInterviewSchedule(value: string): string {
  return value.replace('T', ' ').replace(/\.\d{3}Z$/, '');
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
