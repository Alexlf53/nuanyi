'use client';

export type LeadPoolStatus =
  | 'new'
  | 'pending_follow'
  | 'contacted'
  | 'waiting_company'
  | 'company_overdue'
  | 'completed';

export type DeliveryStatus =
  | 'delivered'
  | 'viewed'
  | 'processing'
  | 'matched'
  | 'not_matched'
  | 'interview_invited';

export type LeadPoolSource = 'miniapp_delivery' | 'platform_record' | 'operation_recommend';

export type LeadPoolRow = {
  key: string;
  leadId: string;
  candidateName: string;
  maskedMobile: string;
  jobTitle: string;
  companyName: string;
  city: string;
  leadStatus: LeadPoolStatus;
  deliveryStatus: DeliveryStatus;
  source: LeadPoolSource;
  appliedAt: string;
  updatedAt: string;
  currentStaff: string;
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
};

export type LeadPoolApiAdapter = {
  list(query?: LeadPoolListQuery): Promise<LeadPoolRow[]>;
  detail(leadId: string): Promise<LeadPoolDetail>;
};

export const leadStatusLabelMap: Record<LeadPoolStatus, string> = {
  new: '新线索',
  pending_follow: '待客服跟进',
  contacted: '已联系求职者',
  waiting_company: '等待企业反馈',
  company_overdue: '企业超时未反馈',
  completed: '跟进完成',
};

export const deliveryStatusLabelMap: Record<DeliveryStatus, string> = {
  delivered: '已投递',
  viewed: '企业已查看',
  processing: '企业继续处理',
  matched: '较匹配待邀约',
  not_matched: '暂未匹配成功',
  interview_invited: '已收到面试邀请',
};

export const leadSourceLabelMap: Record<LeadPoolSource, string> = {
  miniapp_delivery: '小程序投递',
  platform_record: '平台代录',
  operation_recommend: '运营推荐',
};

export const leadStatusDotClassMap: Record<LeadPoolStatus, string> = {
  new: 'admin-status-dot-pending',
  pending_follow: 'admin-status-dot-pending',
  contacted: 'admin-status-dot-risk',
  waiting_company: 'admin-status-dot-risk',
  company_overdue: 'admin-status-dot-rejected',
  completed: 'admin-status-dot-approved',
};

export const LEAD_POOL_API_SOURCE = 'mock' as const;
export const LEAD_POOL_SEARCH_TRIGGER = 'submit' as const;
export const LEAD_POOL_TABLE_SCROLL_X = 1240;

const mockLeadDetails: LeadPoolDetail[] = [
  {
    key: 'lead-1001',
    leadId: 'lead-1001',
    candidateName: '王明',
    maskedMobile: '138****2468',
    jobTitle: '行政文员',
    companyName: '上海云舟科技有限公司',
    city: '上海市',
    leadStatus: 'pending_follow',
    deliveryStatus: 'delivered',
    source: 'miniapp_delivery',
    appliedAt: '2026-07-01 09:18:00',
    updatedAt: '2026-07-01 09:42:00',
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
    leadStatus: 'waiting_company',
    deliveryStatus: 'processing',
    source: 'platform_record',
    appliedAt: '2026-06-30 15:10:00',
    updatedAt: '2026-07-01 08:55:00',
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
      { time: '2026-07-01 08:55:00', status: '企业继续处理', source: '企业', remark: '企业已查看，等待面试安排' },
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
    leadStatus: 'company_overdue',
    deliveryStatus: 'viewed',
    source: 'miniapp_delivery',
    appliedAt: '2026-06-27 10:35:00',
    updatedAt: '2026-07-01 09:05:00',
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
      { time: '2026-07-01 09:05:00', status: '企业超时未反馈', source: '系统', remark: '超过 3 个工作日' },
    ],
    jobInfo: {
      salary: '4,500-6,000 元/月',
      address: '苏州市吴中区工业园 6 号仓',
      accessibilityTags: ['辅助设备', '岗位适配评估'],
    },
    followRecords: [
      { time: '2026-07-01 09:05:00', operator: '系统', target: '企业', result: '待催办', remark: '需要客服确认反馈进度' },
    ],
    operationLogs: [
      { time: '2026-07-01 09:05:00', operator: '系统', action: '标记超时', remark: '企业未反馈' },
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
    leadStatus: 'new',
    deliveryStatus: 'delivered',
    source: 'operation_recommend',
    appliedAt: '2026-07-01 10:02:00',
    updatedAt: '2026-07-01 10:02:00',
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
    leadStatus: 'contacted',
    deliveryStatus: 'matched',
    source: 'miniapp_delivery',
    appliedAt: '2026-06-29 14:28:00',
    updatedAt: '2026-07-01 09:30:00',
    currentStaff: '何敏',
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
      { time: '2026-06-30 18:10:00', status: '较匹配待邀约', source: '企业', remark: '企业初筛通过' },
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
    deliveryStatus: detail.deliveryStatus,
    source: detail.source,
    appliedAt: detail.appliedAt,
    updatedAt: detail.updatedAt,
    currentStaff: detail.currentStaff,
  };
}

export const leadPoolApi: LeadPoolApiAdapter = {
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
};
