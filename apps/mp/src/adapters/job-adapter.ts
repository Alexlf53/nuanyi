import { jobHomeRuntimeCopy } from './mp-fixture';
import { isJobApiEnabled } from './mp-config';
import { fetchMiniappJobDetail, fetchMiniappJobs, type MiniappJobListQuery } from './miniapp-job-api';
import type { JobSummary, ListScene, RuntimeStateCopy } from '@/types/models';

export interface JobHomeViewModel {
  jobListScene: ListScene<JobSummary>;
  selectedQuickFilter: string;
  currentCity: string;
  selectedFilterCount: number;
}

export interface LoadableJobDetailViewModel {
  data?: JobSummary;
  source: 'api' | 'unavailable' | 'error';
  runtimeCopy?: RuntimeStateCopy;
  actionKind?: 'back' | 'retry';
}

const emptyJobItems: JobSummary[] = [];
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

  return createJobHomeData(await fetchMiniappJobs(query));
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
  if (!isJobApiEnabled() || !jobId) {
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
