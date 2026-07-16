import { type EnterpriseSession } from '@nuanyi/shared-kernel';

import type {
  CandidateListQuery,
  CandidateListResult,
  CandidateRecord,
  EnterpriseCandidateSessionContext,
} from './candidate-contract';
import {
  ensureEnterpriseCandidateSessionContext,
  getCandidateApiSource,
  getEnterpriseCandidateFromApi,
  listEnterpriseCandidatesFromApi,
} from './candidate-api-client';

const mockCandidates: CandidateRecord[] = [
  {
    candidateId: 'candidate-search-001',
    candidateName: '林晓',
    mobile: '13812349876',
    maskedMobile: '138****9876',
    city: '浙江 杭州 西湖区',
    highestEducation: '本科',
    workYears: '3-5年',
    expectedPosition: '客服专员',
    expectedCity: '杭州',
    expectedSalary: '7000 - 9000 元/月',
    disabilityInfo: '听力残疾 / 四级',
    certificationStatus: '残疾证审核通过',
    accessibilityTags: ['接受听障', '无障碍办公'],
    skills: ['客户服务', '工单处理', '售后跟进'],
    educationSummary: '浙江工商大学 · 电子商务 · 本科',
    workSummary: '4 年客服与售后经验，熟悉工单系统和在线沟通。',
    attachmentResumeName: '林晓-客服专员.pdf',
    detailContactNote: '人才搜索场景详情当前按产品口径展示完整手机号；不展示敏感证件信息。',
    latestNote: '附件下载地址仍等待 API 提供。',
  },
  {
    candidateId: 'candidate-search-002',
    candidateName: '周宁',
    mobile: '13700004567',
    maskedMobile: '137****4567',
    city: '江苏 南京 建邺区',
    highestEducation: '大专',
    workYears: '1-3年',
    expectedPosition: '行政助理',
    expectedCity: '南京',
    expectedSalary: '6000 - 7500 元/月',
    disabilityInfo: '肢体残疾 / 四级',
    certificationStatus: '残疾证审核通过',
    accessibilityTags: ['弹性通勤'],
    skills: ['行政支持', '会议安排', '档案整理'],
    educationSummary: '南京城市职业学院 · 行政管理 · 大专',
    workSummary: '2 年行政助理经验，能独立完成会议和资料整理工作。',
    attachmentResumeName: '周宁-行政助理.docx',
    detailContactNote: '人才搜索场景详情当前按产品口径展示完整手机号；不展示敏感证件信息。',
    latestNote: '附件下载地址仍等待 API 提供。',
  },
];

export function createEnterpriseCandidateSessionContext(session: EnterpriseSession): EnterpriseCandidateSessionContext {
  return {
    companyId: session.company.id,
    accountId: session.account.id,
    companyName: session.company.name,
    companyAuthStatus: session.company.authStatus,
  };
}

export async function listEnterpriseCandidates(
  query: CandidateListQuery = {},
  sessionContext?: EnterpriseCandidateSessionContext,
): Promise<CandidateListResult> {
  if (getCandidateApiSource() === 'mock') {
    await waitForMockLatency();
    const keyword = query.keyword?.trim();
    const items = keyword ? mockCandidates.filter((candidate) => (
      candidate.candidateName.includes(keyword)
      || candidate.expectedPosition.includes(keyword)
      || candidate.city.includes(keyword)
    )) : mockCandidates;
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 10;

    return {
      items: items.slice((page - 1) * pageSize, page * pageSize),
      page,
      pageSize,
      total: items.length,
      totalPages: Math.ceil(items.length / pageSize),
    };
  }

  ensureEnterpriseCandidateSessionContext(sessionContext);
  return listEnterpriseCandidatesFromApi(query, sessionContext);
}

export async function getEnterpriseCandidate(
  candidateId: string,
  sessionContext?: EnterpriseCandidateSessionContext,
): Promise<CandidateRecord> {
  if (getCandidateApiSource() === 'mock') {
    await waitForMockLatency();
    const candidate = mockCandidates.find((item) => item.candidateId === candidateId);
    if (!candidate) {
      throw new Error('简历详情暂不可用，请稍后重试');
    }

    return candidate;
  }

  ensureEnterpriseCandidateSessionContext(sessionContext);
  return getEnterpriseCandidateFromApi(candidateId, sessionContext);
}

function waitForMockLatency(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 120);
  });
}
