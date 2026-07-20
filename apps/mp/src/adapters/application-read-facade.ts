import { fetchMiniappApplicationRecordDetail, fetchMiniappApplicationRecords } from './miniapp-application-api';
import {
  getApplicationRecordData,
  getApplicationRecordDetail,
  mergeApplicationRecordsFromApi,
  mergeInterviewRecordsFromApi,
  upsertApplicationRecordFromApi,
} from './miniapp-application-record-store';
import { fetchMiniappInterviewDetail, fetchMiniappInterviews } from './miniapp-interview-api';
import type { ApplicationRecord, BrowseRecord, ListScene } from '@/types/models';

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

export interface LoadableRecordCenterViewModel extends LoadableViewModel<RecordCenterViewModel> {
  pagination: ApplicationRecordPagination;
  interviewPagination: InterviewRecordPagination;
}

export interface LoadableInterviewRecordViewModel extends LoadableViewModel<RecordCenterViewModel> {
  pagination: InterviewRecordPagination;
}

export const APPLICATION_RECORD_PAGE_SIZE = 20;
export const INTERVIEW_RECORD_PAGE_SIZE = 20;

const recordReadFallbackNotice = '投递进展暂时没有同步成功，已先展示可查看记录。稍后可重试刷新。';
const interviewReadFallbackNotice = '面试进展暂时没有同步成功，请稍后重试。';
const applicationDetailReadFallbackNotice = '投递详情暂时没有同步成功，已先展示可查看详情。稍后可重试刷新。';
const interviewDetailReadFallbackNotice = '面试详情暂时没有同步成功，已先展示可查看详情。稍后可重试刷新。';

function createApplicationRecordFallbackPagination(page: number, pageSize: number): ApplicationRecordPagination {
  const data = getApplicationRecordData();
  return {
    page,
    pageSize,
    totalItems: data.applicationScene.items.length,
    hasMore: false,
  };
}

function createInterviewRecordFallbackPagination(page: number, pageSize: number): InterviewRecordPagination {
  const data = getApplicationRecordData();
  return {
    page,
    pageSize,
    totalItems: data.interviewScene.items.length,
    hasMore: false,
  };
}

function getReadFailureNotice(error: unknown, fallbackNotice: string) {
  return error instanceof Error ? error.message : fallbackNotice;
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
      data: getRecordData(),
      source: 'fallback',
      notice: getReadFailureNotice(error, interviewReadFallbackNotice),
      pagination: createInterviewRecordFallbackPagination(page, pageSize),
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
  } catch (error) {
    return {
      data: getRecordData(),
      source: 'fallback',
      notice: getReadFailureNotice(error, recordReadFallbackNotice),
      pagination: createApplicationRecordFallbackPagination(page, pageSize),
      interviewPagination: createInterviewRecordFallbackPagination(1, INTERVIEW_RECORD_PAGE_SIZE),
    };
  }
}

export async function loadRecordData(): Promise<RecordCenterViewModel> {
  return (await loadRecordDataWithState()).data;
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
          notice: applicationDetailReadFallbackNotice,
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
      source: 'api',
    };
  } catch {
    return {
      data: getApplicationDetail(applicationId),
      source: 'fallback',
      notice: interviewDetailReadFallbackNotice,
    };
  }
}

export async function loadApplicationDetail(applicationId?: string) {
  return (await loadApplicationDetailWithState(applicationId)).data;
}
