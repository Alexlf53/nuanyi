import {
  expectations,
  jobHomeRuntimeCopy,
} from './mp-fixture';
import { isJobApiEnabled } from './mp-config';
import { fetchMiniappJobDetail, fetchMiniappJobs, type MiniappJobListQuery } from './miniapp-job-api';
import type { JobSummary, ListScene } from '@/types/models';

export interface JobHomeViewModel {
  expectations: typeof expectations;
  activeExpectation: (typeof expectations)[number];
  jobListScene: ListScene<JobSummary>;
  selectedQuickFilter: string;
  currentCity: string;
  selectedFilterCount: number;
}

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
