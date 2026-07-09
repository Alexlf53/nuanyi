'use client';

import { requestAdminJson } from '../shared/admin-api-client';

export type CandidatePoolRow = {
  candidateId: string;
  name: string;
  maskedMobile: string;
  city: string;
  disabilityCertificationStatus: string;
  jobIntention: string;
  resumeCompleteness: string;
  attachmentStatus: string;
  latestUpdatedAt: string;
  source: string;
};

export type CandidatePoolDetail = CandidatePoolRow & {
  basicInfo: {
    gender: string;
    age: string;
    education: string;
  };
  expectations: {
    desiredCity: string;
    desiredRole: string;
    desiredSalary: string;
  };
  experienceSummary: {
    educationSummary: string;
    workSummary: string;
  };
  disabilitySummary: {
    certificationStatus: string;
    disabilityType: string;
    disabilityLevel: string;
    supportNote: string;
  };
  attachments: Array<{
    key: string;
    label: string;
    status: string;
  }>;
  sourceRecords: Array<{
    key: string;
    time: string;
    title: string;
    summary: string;
  }>;
};

export type CandidatePoolListViewModel = {
  rows: CandidatePoolRow[];
  detailsById: Record<string, CandidatePoolDetail>;
  readinessMessage: string;
  filterOptions: {
    disabilityCertificationStatuses: string[];
    attachmentStatuses: string[];
  };
};

const CANDIDATE_API_BASE_PATH = '/api/v1';
const candidatePoolEndpoints = {
  list: '/admin/candidates',
  detail: (candidateId: string) => `/admin/candidates/${encodeURIComponent(candidateId)}`,
} as const;

const fallbackRows: CandidatePoolDetail[] = [
  {
    candidateId: 'candidate-demo-1',
    name: '林小北',
    maskedMobile: '138****6621',
    city: '杭州',
    disabilityCertificationStatus: '已认证',
    jobIntention: '新媒体运营 / 客服支持',
    resumeCompleteness: '已补齐核心经历',
    attachmentStatus: '附件简历已上传',
    latestUpdatedAt: '2026-07-09 18:20',
    source: '平台候选人池 fallback',
    basicInfo: {
      gender: '女',
      age: '27 岁',
      education: '本科 / 电子商务',
    },
    expectations: {
      desiredCity: '杭州',
      desiredRole: '新媒体运营',
      desiredSalary: '6k-8k',
    },
    experienceSummary: {
      educationSummary: '浙江传媒学院，本科，电子商务专业。',
      workSummary: '3 年客服与内容运营经验，做过私域社群与短视频账号维护。',
    },
    disabilitySummary: {
      certificationStatus: '残障认证已完成',
      disabilityType: '肢体残障',
      disabilityLevel: '四级',
      supportNote: '通勤可接受，优先考虑可提供电梯办公环境的岗位。',
    },
    attachments: [
      { key: 'resume', label: '附件简历', status: '已上传' },
      { key: 'certificate', label: '残疾证材料', status: '已核验' },
    ],
    sourceRecords: [
      { key: 'source-1', time: '2026-07-09 18:20', title: '进入候选人池', summary: '等待后续接真实 admin candidates API。' },
      { key: 'source-2', time: '2026-07-08 11:00', title: '简历更新', summary: '候选人补充了最近一段客服支持经历。' },
    ],
  },
];

async function requestCandidateList() {
  return requestAdminJson<CandidatePoolDetail[]>(candidatePoolEndpoints.list, {
    basePath: CANDIDATE_API_BASE_PATH,
    includeAdminSessionHeader: true,
    createError: (message, status) => new Error(`${status}:${message}`),
  });
}

async function requestCandidateDetail(candidateId: string) {
  return requestAdminJson<CandidatePoolDetail>(candidatePoolEndpoints.detail(candidateId), {
    basePath: CANDIDATE_API_BASE_PATH,
    includeAdminSessionHeader: true,
    createError: (message, status) => new Error(`${status}:${message}`),
  });
}

function buildRows(details: CandidatePoolDetail[]): CandidatePoolRow[] {
  return details.map((detail) => ({
    candidateId: detail.candidateId,
    name: detail.name,
    maskedMobile: detail.maskedMobile,
    city: detail.city,
    disabilityCertificationStatus: detail.disabilityCertificationStatus,
    jobIntention: detail.jobIntention,
    resumeCompleteness: detail.resumeCompleteness,
    attachmentStatus: detail.attachmentStatus,
    latestUpdatedAt: detail.latestUpdatedAt,
    source: detail.source,
  }));
}

function buildFilterOptions(rows: CandidatePoolRow[]) {
  return {
    disabilityCertificationStatuses: Array.from(new Set(rows.map((row) => row.disabilityCertificationStatus))),
    attachmentStatuses: Array.from(new Set(rows.map((row) => row.attachmentStatus))),
  };
}

export async function listCandidatePool(): Promise<CandidatePoolListViewModel> {
  try {
    const rows = await requestCandidateList();
    const details = await Promise.all(
      rows.map(async (row) => {
        try {
          return await requestCandidateDetail(row.candidateId);
        } catch {
          return row;
        }
      }),
    );

    const candidateRows = buildRows(details);

    return {
      rows: candidateRows,
      detailsById: Object.fromEntries(details.map((detail) => [detail.candidateId, detail])),
      readinessMessage: '平台候选人池默认走真实 admin candidates API；接口未就绪时回退本地 fallback。',
      filterOptions: buildFilterOptions(candidateRows),
    };
  } catch {
    const candidateRows = buildRows(fallbackRows);

    return {
      rows: candidateRows,
      detailsById: Object.fromEntries(fallbackRows.map((detail) => [detail.candidateId, detail])),
      readinessMessage: '平台候选人池真实 API 尚未就绪，当前展示 fallback 页面壳，不伪造附件下载。',
      filterOptions: buildFilterOptions(candidateRows),
    };
  }
}

export async function getCandidatePoolDetail(candidateId: string, fallbackDetail?: CandidatePoolDetail | null) {
  try {
    return await requestCandidateDetail(candidateId);
  } catch {
    if (fallbackDetail) {
      return fallbackDetail;
    }
    throw new Error('候选人详情加载失败');
  }
}
