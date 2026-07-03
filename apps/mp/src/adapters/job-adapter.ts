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

function createJobHomeData(jobItems: JobSummary[]): JobHomeViewModel {
  return {
    expectations,
    activeExpectation: expectations.find((item) => item.isCurrent) ?? expectations[0],
    jobListScene: {
      items: jobItems,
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
