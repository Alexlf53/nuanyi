import {
  applicationCheckItems,
  applicationRecords,
  expectations,
  jobHomeRuntimeCopy,
  messageRuntimeCopy,
  messages,
  profileCommonActions,
  profileOverview,
  profileSettings,
} from './mp-fixture';
import { isJobApiEnabled } from './mp-config';
import { createMiniappApplication, precheckMiniappApplication } from './miniapp-application-api';
import {
  getApplicationRecordData,
  getApplicationRecordDetail,
  mergeInterviewRecordsFromApi,
  rememberCreatedApplicationRecord
} from './miniapp-application-record-store';
import { createInterviewMessageFromApi } from './mp-fixture';
import { fetchMiniappJobDetail, fetchMiniappJobs, type MiniappJobListQuery } from './miniapp-job-api';
import { fetchMiniappInterviewDetail, fetchMiniappInterviews } from './miniapp-interview-api';
import {
  fetchMiniappCurrentResume,
  saveMiniappCurrentResume,
  type SaveMiniappResumeRequestDto
} from './miniapp-resume-api';
import type { ApplicationRecord, BrowseRecord, JobSummary, ListScene, MessageItem } from '@/types/models';

export interface JobHomeViewModel {
  expectations: typeof expectations;
  activeExpectation: (typeof expectations)[number];
  jobListScene: ListScene<JobSummary>;
  selectedQuickFilter: string;
  currentCity: string;
  selectedFilterCount: number;
}

export interface RecordCenterViewModel {
  browseScene: ListScene<BrowseRecord>;
  applicationScene: ListScene<ApplicationRecord>;
  interviewScene: ListScene<ApplicationRecord>;
}

export type MessageCenterViewModel = ListScene<MessageItem>;

const emptyJobItems: JobSummary[] = [];

// P0 防御性过滤，不代表正式职位状态机；真实可展示规则等待 shared-kernel/API 契约替换。
function filterPublishedJobs(jobItems: JobSummary[]) {
  return jobItems.filter((job) => job.publicationState === 'published');
}

function createJobHomeData(jobItems: JobSummary[]): JobHomeViewModel {
  return {
    expectations,
    activeExpectation: expectations.find((item) => item.isCurrent) ?? expectations[0],
    jobListScene: {
      items: filterPublishedJobs(jobItems),
      runtimeCopy: jobHomeRuntimeCopy
    },
    selectedQuickFilter: '全部',
    currentCity: '杭州',
    selectedFilterCount: 0
  };
}

export function getJobHomeData(): JobHomeViewModel {
  return createJobHomeData(emptyJobItems);
}

export async function loadJobHomeData(query?: MiniappJobListQuery): Promise<JobHomeViewModel> {
  if (!isJobApiEnabled()) {
    return getJobHomeData();
  }

  try {
    return createJobHomeData(await fetchMiniappJobs(query));
  } catch {
    return createJobHomeData(emptyJobItems);
  }
}

export function getJobDetail(): JobSummary | undefined {
  return undefined;
}

export async function loadJobDetail(jobId?: string): Promise<JobSummary | undefined> {
  if (!isJobApiEnabled() || !jobId) {
    return getJobDetail();
  }

  try {
    return await fetchMiniappJobDetail(jobId);
  } catch {
    return undefined;
  }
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
  tags: [],
  accessibilityTags: [],
  workDistrict: '地区待同步',
  workAddress: '地址待同步',
  distanceText: '',
  experienceRequirement: '经验待同步',
  educationRequirement: '学历待同步',
  detail: '职位 API 暂未返回该职位信息，请返回列表重新进入。',
  headcount: 0,
  workTime: '工作时间待同步',
  benefits: [],
  statusText: '职位信息待同步',
  publishedAt: ''
};

export function getApplicationCheckData(jobId?: string) {
  return {
    job: getJobDetail() ?? { ...missingJobSummary, id: jobId ?? missingJobSummary.id },
    fallbackApplicationId: applicationRecords[0].id,
    items: applicationCheckItems,
    resumeMissingFields: ['教育经历或工作经历']
  };
}

export async function loadApplicationCheckData(jobId?: string) {
  const job = (await loadJobDetail(jobId)) ?? { ...missingJobSummary, id: jobId ?? missingJobSummary.id };

  return {
    ...getApplicationCheckData(jobId),
    job
  };
}

export function getRecordData(): RecordCenterViewModel {
  return getApplicationRecordData();
}

export async function loadRecordData(): Promise<RecordCenterViewModel> {
  if (!isJobApiEnabled()) {
    return getRecordData();
  }

  try {
    return mergeInterviewRecordsFromApi(await fetchMiniappInterviews());
  } catch {
    return getRecordData();
  }
}

export function getApplicationDetail(applicationId?: string) {
  return getApplicationRecordDetail(applicationId);
}

export async function loadApplicationDetail(applicationId?: string) {
  if (!isJobApiEnabled()) {
    return getApplicationDetail(applicationId);
  }

  try {
    const interviewRecords = await fetchMiniappInterviews();
    const matchedInterview = interviewRecords.find((item) => item.applicationId === applicationId || item.interviewId === applicationId);

    if (matchedInterview) {
      mergeInterviewRecordsFromApi([await fetchMiniappInterviewDetail(matchedInterview.interviewId)]);
    } else {
      mergeInterviewRecordsFromApi(interviewRecords);
    }

    return getApplicationDetail(applicationId);
  } catch {
    return getApplicationDetail(applicationId);
  }
}

export function getMessages(): MessageCenterViewModel {
  return {
    items: messages,
    runtimeCopy: messageRuntimeCopy
  };
}

export async function loadMessages(): Promise<MessageCenterViewModel> {
  if (!isJobApiEnabled()) {
    return getMessages();
  }

  try {
    const interviewMessages = (await fetchMiniappInterviews()).map(createInterviewMessageFromApi);

    return {
      items: [
        ...interviewMessages,
        ...messages.filter((item) => item.type !== '面试通知' && !interviewMessages.some((message) => message.id === item.id))
      ],
      runtimeCopy: messageRuntimeCopy
    };
  } catch {
    return getMessages();
  }
}

export function getProfileOverview() {
  return {
    profile: profileOverview,
    commonActions: profileCommonActions,
    settings: profileSettings
  };
}

export async function loadCurrentResume() {
  return fetchMiniappCurrentResume();
}

export async function saveCurrentResume(data: SaveMiniappResumeRequestDto) {
  return saveMiniappCurrentResume(data);
}

export async function precheckApplication(jobId: string) {
  return precheckMiniappApplication({ jobId });
}

export async function createApplication(jobId: string) {
  const created = await createMiniappApplication({ jobId });

  if (created) {
    const job = await loadJobDetail(jobId);
    rememberCreatedApplicationRecord(created, job);
  }

  return created;
}
