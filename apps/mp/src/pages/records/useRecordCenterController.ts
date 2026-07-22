import { computed, ref } from 'vue';
import {
  APPLICATION_RECORD_PAGE_SIZE,
  INTERVIEW_RECORD_PAGE_SIZE,
  getRecordData,
  loadInterviewRecordsWithState,
  loadRecordDataWithState,
  type ApplicationRecordPagination,
  type InterviewRecordPagination,
} from '@/adapters/application-adapter';
import { createInterviewGroups } from './record-groups';
import { getCurrentMonthDateRange } from './record-view';
import type { RecordTab } from './record-view';

export interface RecordDateRange {
  startDate?: string;
  endDate?: string;
}

export function useRecordCenterController(activeTab: { value: RecordTab }) {
  const requestVersion = ref(0);
  const recordData = ref(getRecordData());
  const recordNotice = ref('');
  const dateRange = ref<RecordDateRange>(getCurrentMonthDateRange());
  const recordLoading = ref(true);
  const applicationLoadingMore = ref(false);
  const applicationLoadMoreFailed = ref(false);
  const applicationPagination = ref<ApplicationRecordPagination>({
    page: 1,
    pageSize: APPLICATION_RECORD_PAGE_SIZE,
    totalItems: 0,
    hasMore: false,
  });
  const interviewLoadingMore = ref(false);
  const interviewLoadMoreFailed = ref(false);
  const interviewPagination = ref<InterviewRecordPagination>({
    page: 1,
    pageSize: INTERVIEW_RECORD_PAGE_SIZE,
    totalItems: 0,
    hasMore: false,
  });

  const interviewGroups = computed(() => createInterviewGroups(recordData.value.interviewScene.items));
  const activeScene = computed(() => {
    if (activeTab.value === '全部') {
      return {
        items: [...recordData.value.applicationScene.items, ...recordData.value.interviewScene.items, ...recordData.value.browseScene.items],
        runtimeCopy: recordData.value.applicationScene.runtimeCopy,
      };
    }

    if (activeTab.value === '我看过') {
      return recordData.value.browseScene;
    }

    if (activeTab.value === '面试') {
      return recordData.value.interviewScene;
    }

    return recordData.value.applicationScene;
  });

  function invalidateRecordRequests() {
    requestVersion.value += 1;
    recordLoading.value = false;
    applicationLoadingMore.value = false;
    interviewLoadingMore.value = false;
  }

  async function refreshRecordData() {
    const currentRequestVersion = requestVersion.value + 1;
    requestVersion.value = currentRequestVersion;
    recordLoading.value = true;
    applicationLoadMoreFailed.value = false;
    interviewLoadMoreFailed.value = false;
    const result = await loadRecordDataWithState({
      ...dateRange.value,
      page: 1,
      pageSize: APPLICATION_RECORD_PAGE_SIZE,
      append: false,
    });
    if (currentRequestVersion !== requestVersion.value) {
      return result;
    }
    if (result.source === 'api') {
      recordData.value = result.data;
      applicationPagination.value = result.pagination;
      interviewPagination.value = result.interviewPagination;
      recordNotice.value = '';
    } else {
      recordNotice.value = result.notice;
    }
    recordLoading.value = false;
    return result;
  }

  async function loadMoreApplicationRecords() {
    if (
      recordLoading.value
      || applicationLoadingMore.value
      || !applicationPagination.value.hasMore
      || !['全部', '投递'].includes(activeTab.value)
    ) {
      return;
    }

    applicationLoadingMore.value = true;
    applicationLoadMoreFailed.value = false;
    const currentRequestVersion = requestVersion.value;
    const result = await loadRecordDataWithState({
      ...dateRange.value,
      page: applicationPagination.value.page + 1,
      pageSize: APPLICATION_RECORD_PAGE_SIZE,
      append: true,
    });
    if (currentRequestVersion !== requestVersion.value) {
      return;
    }
    if (result.source === 'api') {
      recordData.value = result.data;
      applicationPagination.value = result.pagination;
    } else {
      applicationLoadMoreFailed.value = true;
      recordNotice.value = result.notice ?? '';
    }

    applicationLoadingMore.value = false;
  }

  async function loadMoreInterviewRecords() {
    if (recordLoading.value || interviewLoadingMore.value || !interviewPagination.value.hasMore) {
      return;
    }

    interviewLoadingMore.value = true;
    interviewLoadMoreFailed.value = false;
    const currentRequestVersion = requestVersion.value;
    const result = await loadInterviewRecordsWithState({
      ...dateRange.value,
      page: interviewPagination.value.page + 1,
      pageSize: INTERVIEW_RECORD_PAGE_SIZE,
      append: true,
    });
    if (currentRequestVersion !== requestVersion.value) {
      return;
    }
    if (result.source === 'api') {
      recordData.value = result.data;
      interviewPagination.value = result.pagination;
    } else {
      interviewLoadMoreFailed.value = true;
      recordNotice.value = result.notice ?? '';
    }

    interviewLoadingMore.value = false;
  }

  function updateDateRange(range: RecordDateRange) {
    dateRange.value = { ...range };
    return refreshRecordData();
  }

  return {
    recordData,
    recordNotice,
    dateRange,
    recordLoading,
    applicationLoadingMore,
    applicationLoadMoreFailed,
    applicationPagination,
    interviewLoadingMore,
    interviewLoadMoreFailed,
    interviewPagination,
    interviewGroups,
    activeScene,
    refreshRecordData,
    invalidateRecordRequests,
    updateDateRange,
    loadMoreApplicationRecords,
    loadMoreInterviewRecords,
  };
}
