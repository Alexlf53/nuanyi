export type DeliveryStatus =
  | 'pending'
  | 'viewed'
  | 'processing'
  | 'matched'
  | 'not_matched'
  | 'interview_invited';

export interface DeliveryListQuery {
  jobTitle?: string;
  candidateName?: string;
  status?: DeliveryStatus | 'all';
  experienceRequirement?: string | 'all';
  educationRequirement?: string | 'all';
}

export interface DeliveryRecord {
  deliveryId: string;
  candidateName: string;
  maskedMobile: string;
  city: string;
  educationRequirement: string;
  experienceRequirement: string;
  disabilityInfo: string;
  certificationStatus: string;
  expectedPosition: string;
  expectedCity: string;
  expectedSalary: string;
  jobTitle: string;
  jobCity: string;
  jobSalary: string;
  status: DeliveryStatus;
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
}

export interface DeliveryListResult {
  items: DeliveryRecord[];
  total: number;
}

export const deliveryStatusMeta: Record<DeliveryStatus, { label: string; color: string }> = {
  pending: { label: '待处理', color: '#d48806' },
  viewed: { label: '已查看', color: '#1677ff' },
  processing: { label: '继续处理中', color: '#13a8a8' },
  matched: { label: '合适待邀约', color: '#389e0d' },
  not_matched: { label: '不合适', color: '#cf1322' },
  interview_invited: { label: '已邀约面试', color: '#531dab' },
};

export const deliveryExperienceOptions = ['不限', '应届生', '1年以内', '1-3年', '3-5年', '5-10年', '10年以上'] as const;
export const deliveryEducationOptions = ['不限', '初中及以下', '高中/中专', '大专', '本科', '硕士及以上'] as const;

const mockDeliveryRecords: DeliveryRecord[] = [
  {
    deliveryId: 'delivery-20260701-001',
    candidateName: '李明',
    maskedMobile: '138****6021',
    city: '浙江 杭州 西湖区',
    educationRequirement: '大专',
    experienceRequirement: '1-3年',
    disabilityInfo: '听力残疾 / 四级',
    certificationStatus: '残疾证审核通过',
    expectedPosition: '客服专员',
    expectedCity: '杭州',
    expectedSalary: '6000 - 8000 元/月',
    jobTitle: '客服专员',
    jobCity: '浙江 杭州 西湖区',
    jobSalary: '6500 - 8000 元/月',
    status: 'pending',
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
    educationRequirement: '本科',
    experienceRequirement: '3-5年',
    disabilityInfo: '肢体残疾 / 三级',
    certificationStatus: '残疾证审核通过',
    expectedPosition: '仓储文员',
    expectedCity: '苏州',
    expectedSalary: '7000 - 9000 元/月',
    jobTitle: '仓储文员',
    jobCity: '江苏 苏州 工业园区',
    jobSalary: '7000 - 8500 元/月',
    status: 'viewed',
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
    educationRequirement: '高中/中专',
    experienceRequirement: '1年以内',
    disabilityInfo: '视力残疾 / 四级',
    certificationStatus: '残疾证审核通过',
    expectedPosition: '数据录入',
    expectedCity: '上海',
    expectedSalary: '5000 - 6500 元/月',
    jobTitle: '数据录入',
    jobCity: '上海 浦东新区',
    jobSalary: '5000 - 7000 元/月',
    status: 'processing',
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
    educationRequirement: '大专',
    experienceRequirement: '3-5年',
    disabilityInfo: '言语残疾 / 四级',
    certificationStatus: '残疾证审核通过',
    expectedPosition: '行政助理',
    expectedCity: '南京',
    expectedSalary: '5500 - 7500 元/月',
    jobTitle: '行政助理',
    jobCity: '江苏 南京 建邺区',
    jobSalary: '6000 - 7500 元/月',
    status: 'matched',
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
    educationRequirement: '不限',
    experienceRequirement: '5-10年',
    disabilityInfo: '肢体残疾 / 四级',
    certificationStatus: '残疾证审核通过',
    expectedPosition: '门店接待',
    expectedCity: '宁波',
    expectedSalary: '面议',
    jobTitle: '门店接待',
    jobCity: '浙江 宁波 鄞州区',
    jobSalary: '面议',
    status: 'not_matched',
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

export async function listEnterpriseDeliveries(query: DeliveryListQuery = {}): Promise<DeliveryListResult> {
  await waitForMockLatency();

  const items = mockDeliveryRecords.filter((record) => matchesDeliveryQuery(record, query));
  return {
    items,
    total: items.length,
  };
}

export async function getEnterpriseDelivery(deliveryId: string): Promise<DeliveryRecord> {
  await waitForMockLatency();

  const record = mockDeliveryRecords.find((item) => item.deliveryId === deliveryId);
  if (!record) {
    throw new Error('简历记录不存在');
  }

  return record;
}

function matchesDeliveryQuery(record: DeliveryRecord, query: DeliveryListQuery): boolean {
  const jobTitle = query.jobTitle?.trim();
  const candidateName = query.candidateName?.trim();
  const matchesJob = jobTitle ? record.jobTitle.includes(jobTitle) : true;
  const matchesCandidate = candidateName ? record.candidateName.includes(candidateName) : true;
  const matchesStatus = query.status && query.status !== 'all' ? record.status === query.status : true;
  const matchesExperience = query.experienceRequirement && query.experienceRequirement !== 'all'
    ? record.experienceRequirement === query.experienceRequirement
    : true;
  const matchesEducation = query.educationRequirement && query.educationRequirement !== 'all'
    ? record.educationRequirement === query.educationRequirement
    : true;

  return matchesJob && matchesCandidate && matchesStatus && matchesExperience && matchesEducation;
}

function waitForMockLatency(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 120);
  });
}
