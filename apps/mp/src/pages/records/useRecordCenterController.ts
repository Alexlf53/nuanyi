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
import type { RecordTab } from './record-view';

export function useRecordCenterController(activeTab: { value: RecordTab }) {
  const recordData = ref(getRecordData());
  const recordNotice = ref('');
  const recordLoading = ref(false);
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

  async function refreshRecordData() {
    recordLoading.value = true;
    applicationLoadMoreFailed.value = false;
    interviewLoadMoreFailed.value = false;
    const result = await loadRecordDataWithState({ page: 1, pageSize: APPLICATION_RECORD_PAGE_SIZE, append: false });
    recordData.value = result.data;
    recordNotice.value = result.notice ?? '';
    applicationPagination.value = result.pagination;
    interviewPagination.value = result.interviewPagination;
    recordLoading.value = false;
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
    const result = await loadRecordDataWithState({
      page: applicationPagination.value.page + 1,
      pageSize: APPLICATION_RECORD_PAGE_SIZE,
      append: true,
    });
    recordData.value = result.data;

    if (result.source === 'api') {
      applicationPagination.value = result.pagination;
    } else {
      applicationLoadMoreFailed.value = true;
    }

    applicationLoadingMore.value = false;
  }

  async function loadMoreInterviewRecords() {
    if (recordLoading.value || interviewLoadingMore.value || !interviewPagination.value.hasMore) {
      return;
    }

    interviewLoadingMore.value = true;
    interviewLoadMoreFailed.value = false;
    const result = await loadInterviewRecordsWithState({
      page: interviewPagination.value.page + 1,
      pageSize: INTERVIEW_RECORD_PAGE_SIZE,
      append: true,
    });
    recordData.value = result.data;

    if (result.source === 'api') {
      interviewPagination.value = result.pagination;
    } else {
      interviewLoadMoreFailed.value = true;
    }

    interviewLoadingMore.value = false;
  }

  return {
    recordData,
    recordNotice,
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
    loadMoreApplicationRecords,
    loadMoreInterviewRecords,
  };
}
