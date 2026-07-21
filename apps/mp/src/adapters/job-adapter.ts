import { fetchMiniappJobDetail, fetchMiniappJobPage, type MiniappJobListPageViewModel, type MiniappJobListQuery } from './miniapp-job-api';
import type { JobSummary, ListRuntimeCopy, ListScene, RuntimeStateCopy } from '@/types/models';

const JOB_LIST_PAGE_SIZE = 20;
const jobHomeRuntimeCopy: ListRuntimeCopy = {
  loading: { state: 'loading', title: '正在加载职位', description: '正在同步最新职位信息，请稍候。' },
  empty: { state: 'empty', title: '暂无职位', description: '当前条件下暂无可展示职位。' },
  error: { state: 'error', title: '职位列表加载失败', description: '当前网络或服务状态不稳定，请稍后重试。', actionText: '重试' },
};

export interface JobHomeViewModel {
  jobListScene: ListScene<JobSummary>;
  selectedQuickFilter: string;
  currentCity: string;
  selectedFilterCount: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface JobHomePageLoadOptions {
  page?: number;
  pageSize?: number;
  keyword?: string;
  city?: string;
  experienceRequirement?: string;
  educationRequirement?: string;
}

export interface LoadableJobDetailViewModel {
  data?: JobSummary;
  source: 'api' | 'unavailable' | 'error';
  runtimeCopy?: RuntimeStateCopy;
  actionKind?: 'back' | 'retry';
}

const jobDetailUnavailableRuntimeCopy: RuntimeStateCopy = {
  state: 'error',
  title: '职位信息暂不可用',
  description: '该职位可能未发布、已下线，或当前网络暂时不可用。',
  actionText: '返回职位首页'
};

function parsePublishedTimestamp(value: string) {
  const timestamp = Date.parse(value);
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

function sortRankedJobs(jobItems: JobSummary[]) {
  return [...jobItems].sort((left, right) => {
    const publishedAtDiff = parsePublishedTimestamp(right.publishedAt) - parsePublishedTimestamp(left.publishedAt);
    if (publishedAtDiff !== 0) {
      return publishedAtDiff;
    }

    return right.companyId.localeCompare(left.companyId);
  });
}

function createJobHomeData(jobItems: JobSummary[]): JobHomeViewModel {
  const sortedJobItems = sortRankedJobs(jobItems);

  return {
    jobListScene: {
      items: sortedJobItems,
      runtimeCopy: jobHomeRuntimeCopy
    },
    selectedQuickFilter: '全部',
    currentCity: '杭州',
    selectedFilterCount: 0,
    page: 1,
    pageSize: JOB_LIST_PAGE_SIZE,
    hasMore: false
  };
}

function createJobHomePageData(result: MiniappJobListPageViewModel): JobHomeViewModel {
  const sortedJobItems = sortRankedJobs(result.items);

  return {
    jobListScene: {
      items: sortedJobItems,
      runtimeCopy: jobHomeRuntimeCopy
    },
    selectedQuickFilter: '全部',
    currentCity: '杭州',
    selectedFilterCount: 0,
    page: result.pagination.page,
    pageSize: result.pagination.pageSize,
    hasMore: result.pagination.hasMore
  };
}

export function getJobHomeData(): JobHomeViewModel {
  return createJobHomeData([]);
}

export async function loadJobHomePageData(options: JobHomePageLoadOptions = {}): Promise<JobHomeViewModel> {
  return createJobHomePageData(await fetchMiniappJobPage({
    page: options.page ?? 1,
    pageSize: options.pageSize ?? JOB_LIST_PAGE_SIZE,
    keyword: options.keyword,
    city: options.city,
    experienceRequirement: options.experienceRequirement,
    educationRequirement: options.educationRequirement
  }));
}

export async function loadJobHomeData(query?: MiniappJobListQuery): Promise<JobHomeViewModel> {
  return loadJobHomePageData(query);
}

export function getJobDetail(): JobSummary | undefined {
  return undefined;
}

function createJobDetailErrorRuntimeCopy(description: string): RuntimeStateCopy {
  return {
    state: 'error',
    title: '职位详情加载失败',
    description,
    actionText: '重试'
  };
}

export async function loadJobDetailWithState(jobId?: string): Promise<LoadableJobDetailViewModel> {
  if (!jobId) {
    return {
      data: getJobDetail(),
      source: 'unavailable',
      runtimeCopy: jobDetailUnavailableRuntimeCopy,
      actionKind: 'back'
    };
  }

  try {
    const job = await fetchMiniappJobDetail(jobId);

    if (!job) {
      return {
        data: getJobDetail(),
        source: 'unavailable',
        runtimeCopy: jobDetailUnavailableRuntimeCopy,
        actionKind: 'back'
      };
    }

    return {
      data: job,
      source: 'api'
    };
  } catch (error) {
    return {
      data: getJobDetail(),
      source: 'error',
      runtimeCopy: createJobDetailErrorRuntimeCopy(error instanceof Error ? error.message : '职位详情加载失败'),
      actionKind: 'retry'
    };
  }
}

export async function loadJobDetail(jobId?: string): Promise<JobSummary | undefined> {
  return (await loadJobDetailWithState(jobId)).data;
}

export { JOB_LIST_PAGE_SIZE };
