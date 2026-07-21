import { fetchMiniappApplicationRecordDetail, fetchMiniappApplicationRecords } from './miniapp-application-api';
import {
  getApplicationRecordData,
  getApplicationRecordDetail,
  mergeApplicationRecordsFromApi,
  mergeInterviewRecordsFromApi,
  upsertApplicationRecordFromApi,
} from './miniapp-application-record-store';
import { fetchMiniappInterviewDetail, fetchMiniappInterviews } from './miniapp-interview-api';
import { MiniappRequestError } from './mp-request-error';
import type { ApplicationRecord, BrowseRecord, ListScene } from '@/types/models';

export interface RecordCenterViewModel {
  browseScene: ListScene<BrowseRecord>;
  applicationScene: ListScene<ApplicationRecord>;
  interviewScene: ListScene<ApplicationRecord>;
}

export type LoadableViewModel<T> =
  | { data: T; source: 'api'; notice?: string; }
  | { data: undefined; source: 'error'; notice: string; };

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
  startDate?: string;
  endDate?: string;
}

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
  startDate?: string;
  endDate?: string;
}

export type LoadableRecordCenterViewModel =
  | { data: RecordCenterViewModel; source: 'api'; pagination: ApplicationRecordPagination; interviewPagination: InterviewRecordPagination; }
  | { data: undefined; source: 'error'; notice: string; };

export type LoadableInterviewRecordViewModel =
  | { data: RecordCenterViewModel; source: 'api'; pagination: InterviewRecordPagination; }
  | { data: undefined; source: 'error'; notice: string; };

export const APPLICATION_RECORD_PAGE_SIZE = 20;
export const INTERVIEW_RECORD_PAGE_SIZE = 20;

const recordReadErrorNotice = '投递进展暂时没有同步成功，请稍后重试。';
const interviewReadErrorNotice = '面试进展暂时没有同步成功，请稍后重试。';
const applicationDetailReadErrorNotice = '投递详情暂时没有同步成功，请稍后重试。';
const interviewDetailReadErrorNotice = '面试详情暂时没有同步成功，请稍后重试。';

function getReadErrorNotice(error: unknown, defaultNotice: string) {
  if (error instanceof MiniappRequestError) {
    if (error.kind === 'unauthenticated') {
      return '登录状态已失效，请重新登录后查看投递和面试记录。';
    }
    if (error.kind === 'forbidden') {
      return '当前账号暂无权限查看投递和面试记录。';
    }
  }

  return error instanceof Error ? error.message : defaultNotice;
}

export function getRecordData(): RecordCenterViewModel {
  return getApplicationRecordData();
}

export async function loadInterviewRecordsWithState(options: InterviewRecordLoadOptions = {}): Promise<LoadableInterviewRecordViewModel> {
  const page = options.page ?? 1;
  const pageSize = options.pageSize ?? INTERVIEW_RECORD_PAGE_SIZE;

  try {
    const interviewPage = await fetchMiniappInterviews({ page, pageSize, startDate: options.startDate, endDate: options.endDate });
    mergeInterviewRecordsFromApi(interviewPage.items, { append: options.append ?? page > 1 });

    return {
      data: getRecordData(),
      source: 'api',
      pagination: interviewPage.pagination,
    };
  } catch (error) {
    return {
      data: undefined,
      source: 'error',
      notice: getReadErrorNotice(error, interviewReadErrorNotice),
    };
  }
}

export async function loadRecordDataWithState(options: ApplicationRecordLoadOptions = {}): Promise<LoadableRecordCenterViewModel> {
  const page = options.page ?? 1;
  const pageSize = options.pageSize ?? APPLICATION_RECORD_PAGE_SIZE;

  try {
    const applicationPage = await fetchMiniappApplicationRecords({ page, pageSize, startDate: options.startDate, endDate: options.endDate });
    mergeApplicationRecordsFromApi(applicationPage.items, { append: options.append ?? page > 1 });
    const interviewResult = await loadInterviewRecordsWithState({
      page: 1,
      pageSize: INTERVIEW_RECORD_PAGE_SIZE,
      append: false,
      startDate: options.startDate,
      endDate: options.endDate,
    });

    if (interviewResult.source === 'error') {
      return {
        data: undefined,
        source: 'error',
        notice: interviewResult.notice,
      };
    }

    return {
      data: getRecordData(),
      source: 'api',
      pagination: applicationPage.pagination,
      interviewPagination: interviewResult.pagination,
    };
  } catch (error) {
    return {
      data: undefined,
      source: 'error',
      notice: getReadErrorNotice(error, recordReadErrorNotice),
    };
  }
}

export async function loadRecordData(): Promise<RecordCenterViewModel> {
  const result = await loadRecordDataWithState();
  if (result.source === 'error') throw new Error(result.notice);
  return result.data;
}

export function getApplicationDetail(applicationId?: string) {
  return getApplicationRecordDetail(applicationId);
}

export async function loadApplicationDetailWithState(applicationId?: string): Promise<LoadableViewModel<ApplicationRecord | undefined>> {
  try {
    if (applicationId) {
      upsertApplicationRecordFromApi(await fetchMiniappApplicationRecordDetail(applicationId));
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
      source: 'api',
    };
  } catch (error) {
    return {
      data: undefined,
      source: 'error',
      notice: getReadErrorNotice(error, applicationId ? applicationDetailReadErrorNotice : interviewDetailReadErrorNotice),
    };
  }
}

export async function loadApplicationDetail(applicationId?: string) {
  const result = await loadApplicationDetailWithState(applicationId);
  if (result.source === 'error') throw new Error(result.notice);
  return result.data;
}
