import { applicationCheckItems } from './mp-fixture';
import { loadDisabilityCertificationView } from './disability-certification-adapter';
import {
  createMiniappApplication,
  fetchMiniappApplicationRecordDetail,
  fetchMiniappApplicationRecords,
  precheckMiniappApplication
} from './miniapp-application-api';
import { createResumeReadinessItems, loadCurrentResume } from './resume-adapter';
import {
  getApplicationRecordData,
  getApplicationRecordDetail,
  mergeApplicationRecordsFromApi,
  mergeInterviewRecordsFromApi,
  upsertApplicationRecordFromApi
} from './miniapp-application-record-store';
import { getJobDetail, loadJobDetail } from './job-adapter';
import { fetchMiniappInterviewDetail, fetchMiniappInterviews } from './miniapp-interview-api';
import type { ApplicationRecord, BrowseRecord, JobSummary, ListScene } from '@/types/models';

export interface RecordCenterViewModel {
  browseScene: ListScene<BrowseRecord>;
  applicationScene: ListScene<ApplicationRecord>;
  interviewScene: ListScene<ApplicationRecord>;
}

export interface LoadableViewModel<T> {
  data: T;
  source: 'api' | 'fallback';
  notice?: string;
}

export interface ApplicationRecordPagination {
  page: number;
  pageSize: number;
  totalItems: number;
  hasMore: boolean;
}

export interface ApplicationRecordLoadOptions {
  page?: number;
  pageSize?: number;
  append?: boolean;
}

export interface LoadableRecordCenterViewModel extends LoadableViewModel<RecordCenterViewModel> {
  pagination: ApplicationRecordPagination;
  interviewPagination: InterviewRecordPagination;
}

export const APPLICATION_RECORD_PAGE_SIZE = 20;
export const INTERVIEW_RECORD_PAGE_SIZE = 20;

export interface InterviewRecordPagination {
  page: number;
  pageSize: number;
  totalItems: number;
  hasMore: boolean;
}

export interface InterviewRecordLoadOptions {
  page?: number;
  pageSize?: number;
  append?: boolean;
}

export interface LoadableInterviewRecordViewModel extends LoadableViewModel<RecordCenterViewModel> {
  pagination: InterviewRecordPagination;
}

const missingJobSummary: JobSummary = {
  id: 'job-api-missing',
  publicationState: 'published',
  title: '职位信息未加载',
  salaryRange: '待同步',
  companyName: '企业信息待同步',
  companyId: 'company-api-missing',
  companyScale: '规模待同步',
  companyIndustry: '行业待同步',
  companyCertified: false,
  companyDescription: '企业说明待同步',
  tags: [],
  accessibilityTags: [],
  workDistrict: '地区待同步',
  workAddress: '地址待同步',
  distanceText: '距离待同步',
  experienceRequirement: '经验待同步',
  educationRequirement: '学历待同步',
  detail: '职位信息暂未同步，请返回列表重新进入。',
  headcount: 0,
  headcountText: '招聘人数待同步',
  workTime: '工作时间待同步',
  benefits: [],
  statusText: '职位信息待同步',
  statusDescription: '职位状态以企业发布和平台审核结果为准。',
  publishedAt: '',
  publishedAtText: '发布时间待同步'
};

export function getApplicationCheckData(jobId?: string) {
  return {
    job: getJobDetail() ?? { ...missingJobSummary, id: jobId ?? missingJobSummary.id },
    fallbackApplicationId: '',
    items: applicationCheckItems,
    resumeMissingFields: ['基础信息、求职期望、教育经历、工作经历或附件简历']
  };
}

export async function loadApplicationCheckData(jobId?: string) {
  const job = (await loadJobDetail(jobId)) ?? { ...missingJobSummary, id: jobId ?? missingJobSummary.id };
  const certification = await loadDisabilityCertificationView();
  const resume = await loadCurrentResume();
  const readinessItems = createResumeReadinessItems(resume);
  const resumeMissingFields = readinessItems.filter((item) => !item.complete).map((item) => item.title);

  return {
    ...getApplicationCheckData(jobId),
    job,
    items: [
      ...readinessItems.map((item) => ({
        id: item.id,
        title: item.title,
        statusText: item.statusText,
        actionText: item.complete ? '查看' : '去完善',
        complete: item.complete,
        mockAction: { type: 'resume' as const }
      })),
      ...applicationCheckItems.map((item) => item.id === 'disability-auth'
        ? {
            ...item,
            statusText: certification.status.label,
            actionText: certification.status.key === 'not_submitted' ? '去认证' : '查看认证',
            complete: certification.status.tone === 'success'
          }
        : item)
    ],
    resumeMissingFields
  };
}

export function getRecordData(): RecordCenterViewModel {
  return getApplicationRecordData();
}

export async function loadRecordDataWithState(options: ApplicationRecordLoadOptions = {}): Promise<LoadableRecordCenterViewModel> {
  const page = options.page ?? 1;
  const pageSize = options.pageSize ?? APPLICATION_RECORD_PAGE_SIZE;
  try {
    const applicationPage = await fetchMiniappApplicationRecords({ page, pageSize });
    mergeApplicationRecordsFromApi(applicationPage.items, { append: options.append ?? page > 1 });
    const interviewResult = await loadInterviewRecordsWithState({ page: 1, pageSize: INTERVIEW_RECORD_PAGE_SIZE, append: false });

    if (interviewResult.source === 'fallback') {
      return {
        data: interviewResult.data,
        source: 'fallback',
        notice: interviewResult.notice,
        pagination: applicationPage.pagination,
        interviewPagination: interviewResult.pagination,
      };
    }

    return {
      data: getRecordData(),
      source: 'api',
      pagination: applicationPage.pagination,
      interviewPagination: interviewResult.pagination,
    };
  } catch {
    return {
      data: getRecordData(),
      source: 'fallback',
      notice: '投递进展暂时没有同步成功，已先展示可查看记录。稍后可重试刷新。',
      pagination: { page, pageSize, totalItems: getRecordData().applicationScene.items.length, hasMore: false },
      interviewPagination: { page: 1, pageSize: INTERVIEW_RECORD_PAGE_SIZE, totalItems: getRecordData().interviewScene.items.length, hasMore: false },
    };
  }
}

export async function loadRecordData(): Promise<RecordCenterViewModel> {
  return (await loadRecordDataWithState()).data;
}

export async function loadInterviewRecordsWithState(options: InterviewRecordLoadOptions = {}): Promise<LoadableInterviewRecordViewModel> {
  const page = options.page ?? 1;
  const pageSize = options.pageSize ?? INTERVIEW_RECORD_PAGE_SIZE;
  try {
    const interviewPage = await fetchMiniappInterviews({ page, pageSize });
    mergeInterviewRecordsFromApi(interviewPage.items, { append: options.append ?? page > 1 });

    return {
      data: getRecordData(),
      source: 'api',
      pagination: interviewPage.pagination,
    };
  } catch {
    return {
      data: getRecordData(),
      source: 'fallback',
      notice: '面试进展暂时没有同步成功，请稍后重试。',
      pagination: { page, pageSize, totalItems: getRecordData().interviewScene.items.length, hasMore: false },
    };
  }
}

export function getApplicationDetail(applicationId?: string) {
  return getApplicationRecordDetail(applicationId);
}

export async function loadApplicationDetailWithState(applicationId?: string): Promise<LoadableViewModel<ApplicationRecord | undefined>> {
  try {
    if (applicationId) {
      try {
        upsertApplicationRecordFromApi(await fetchMiniappApplicationRecordDetail(applicationId));
      } catch {
        return {
          data: getApplicationDetail(applicationId),
          source: 'fallback',
          notice: '投递详情暂时没有同步成功，已先展示可查看详情。稍后可重试刷新。'
        };
      }
    } else {
      const applicationPage = await fetchMiniappApplicationRecords();
      mergeApplicationRecordsFromApi(applicationPage.items, { append: false });
    }

    const matchedInterview = getApplicationDetail(applicationId)?.interview;

    if (matchedInterview?.interviewId) {
      mergeInterviewRecordsFromApi([await fetchMiniappInterviewDetail(matchedInterview.interviewId)]);
    }

    return {
      data: getApplicationDetail(applicationId),
      source: 'api'
    };
  } catch {
    return {
      data: getApplicationDetail(applicationId),
      source: 'fallback',
      notice: '投递详情暂时没有同步成功，已先展示可查看详情。稍后可重试刷新。'
    };
  }
}

export async function loadApplicationDetail(applicationId?: string) {
  return (await loadApplicationDetailWithState(applicationId)).data;
}

export async function precheckApplication(jobId: string) {
  return precheckMiniappApplication({ jobId });
}

export async function createApplication(jobId: string) {
  return createMiniappApplication({ jobId });
}
