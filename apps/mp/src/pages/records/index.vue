<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import { onHide, onLoad, onReachBottom, onShow, onTabItemTap } from '@dcloudio/uni-app';
import RecordCard from '@/components/records/RecordCard.vue';
import RecordDateFilter from '@/components/records/RecordDateFilter.vue';
import RecordTabs from '@/components/records/RecordTabs.vue';
import RuntimeState from '@/components/RuntimeState.vue';
import { getRecordData } from '@/adapters/application-adapter';
import { requireMiniappLogin } from '@/adapters/miniapp-auth-gate';
import { navigateToMiniappPage } from '@/adapters/mp-navigation';
import { useLargeText } from '@/composables/useLargeText';
import { getApplicationDetailUrl, recordTabs, type RecordTab } from './record-view';
import { useRecordCenterController } from './useRecordCenterController';

const activeTab = ref<RecordTab>('全部');
const tabs = recordTabs;
const { largeTextEnabled } = useLargeText();
const {
  recordData,
  recordNotice,
  dateRange,
  recordLoading,
  hasLoadedRecords,
  applicationLoadingMore,
  applicationLoadMoreFailed,
  applicationPagination,
  interviewLoadingMore,
  interviewLoadMoreFailed,
  interviewPagination,
  recordDateGroups,
  activeScene,
  refreshRecordData,
  invalidateRecordRequests,
  updateDateRange,
  loadMoreApplicationRecords,
  loadMoreInterviewRecords,
} = useRecordCenterController(activeTab);
const errorCopy = computed(() => recordNotice.value ? {
  state: 'error' as const,
  title: '记录暂时不可用',
  description: recordNotice.value,
  actionText: '重试',
} : undefined);
const emptyCopy = computed(() => hasLoadedRecords.value && !recordLoading.value && !recordNotice.value && activeScene.value.items.length === 0 ? {
  state: 'empty' as const,
  title: '暂无数据',
  description: '暂无数据',
} : undefined);
let refreshPromise: Promise<void> | undefined;
let recordsNeedRefresh = true;

function markRecordsChanged() {
  recordsNeedRefresh = true;
}

onLoad(() => {
  uni.$on('records-data-changed', markRecordsChanged);
});

onBeforeUnmount(() => {
  uni.$off('records-data-changed', markRecordsChanged);
});

onShow(() => {
  if (!requireMiniappLogin('/pages/records/index')) {
    invalidateRecordRequests();
    return;
  }

  if (!recordsNeedRefresh) {
    return;
  }

  recordsNeedRefresh = false;
  recordData.value = getRecordData();
  void refreshRecords();
});

onTabItemTap(() => {
  requireMiniappLogin('/pages/records/index');
});

onHide(() => {
  invalidateRecordRequests();
  refreshPromise = undefined;
});

onReachBottom(() => {
  if (activeTab.value === '面试') {
    void loadMoreInterviewRecords();
    return;
  }

  void loadMoreApplicationRecords();
});

function openDetail(applicationId: string, focus?: 'interview') {
  navigateToMiniappPage(getApplicationDetailUrl(applicationId, focus));
}

function changeTab(tab: RecordTab) {
  if (tab === activeTab.value) return;
  activeTab.value = tab;
  void refreshRecords();
}

function refreshRecords() {
  if (refreshPromise) return refreshPromise;
  return trackRefreshPromise(() => refreshRecordData());
}

function applyDateRange(range: { startDate?: string; endDate?: string }) {
  if (refreshPromise) return;
  trackRefreshPromise(() => updateDateRange(range));
}

function trackRefreshPromise(operation: () => Promise<unknown>) {
  const promise = operation().then(() => undefined);
  refreshPromise = promise;
  void promise.then(
    () => clearRefreshPromise(promise),
    () => clearRefreshPromise(promise),
  );
  return promise;
}

function clearRefreshPromise(promise: Promise<void>) {
  if (refreshPromise === promise) {
    refreshPromise = undefined;
  }
}

</script>

<template>
  <view class="ny-page records-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <view class="records-page__toolbar">
      <RecordTabs :active-tab="activeTab" :tabs="tabs" @change="changeTab" />
      <RecordDateFilter :range="dateRange" @change="applyDateRange" />
    </view>

    <view v-if="recordLoading" role="status" aria-label="正在同步记录" />
    <RuntimeState v-else-if="errorCopy" class="records-page__state" :copy="errorCopy" @action="refreshRecords" />
    <RuntimeState v-else-if="emptyCopy" class="records-page__state" :copy="emptyCopy" illustrated-empty />

    <view v-else-if="!recordLoading && !recordNotice" class="records-page__group" role="list" :aria-label="`${activeTab}记录`">
      <view v-for="group in recordDateGroups" :key="group.key" class="records-page__date-group">
        <text class="records-page__date-title">{{ group.title }}</text>
        <RecordCard
          v-for="item in group.items"
          :key="`${item.mode}-${item.record.id}`"
          :item="item.record"
          :mode="item.mode"
          @tap="openDetail(item.record.id, item.mode === 'interview' ? 'interview' : undefined)"
        />
      </view>
    </view>

    <view
      v-if="(activeTab === '全部' || activeTab === '投递') && activeScene.items.length > 0 && !recordLoading && !recordNotice"
      class="records-page__load-more"
      role="status"
      aria-live="polite"
    >
      <text v-if="applicationLoadingMore">正在加载更多投递记录</text>
      <button v-else-if="applicationLoadMoreFailed" class="ny-plain-button" aria-label="重新加载更多投递记录" @tap="loadMoreApplicationRecords">重新加载更多投递记录</button>
      <text v-else-if="!applicationPagination.hasMore">已加载全部投递记录</text>
    </view>

    <view v-if="activeTab === '面试' && activeScene.items.length > 0 && !recordLoading && !recordNotice" class="records-page__load-more" role="status" aria-live="polite">
      <text v-if="interviewLoadingMore">正在加载更多面试记录</text>
      <button v-else-if="interviewLoadMoreFailed" class="ny-plain-button" aria-label="重新加载更多面试记录" @tap="loadMoreInterviewRecords">重新加载更多面试记录</button>
      <text v-else-if="!interviewPagination.hasMore">已加载全部面试记录</text>
    </view>
  </view>
</template>

<style scoped lang="scss">
.records-page {
  --records-list-gap: var(--ny-space-3);

  min-height: 100vh;
  padding: 0;
  background: var(--ny-color-page-bg);
}

.records-page__toolbar {
  display: flex;
  min-width: 0;
  align-items: center;
  justify-content: space-between;
  min-height: 88rpx;
  background: var(--ny-color-card-bg);
  padding: 8rpx var(--ny-page-padding-x);
}

.records-page__toolbar :deep(.record-tabs) {
  min-width: 0;
  flex: 0 1 auto;
  margin-top: 0;
  padding: 0;
  gap: 24rpx;
  overflow: visible;
}

.records-page__toolbar :deep(.record-tabs__tab) {
  min-width: 0;
  flex: 0 0 auto;
  height: 64rpx;
  padding: 0;
  color: var(--ny-color-text-muted);
  font-size: var(--ny-font-body-size);
  font-weight: 500;
}

.records-page__toolbar :deep(.record-tabs__tab.is-active) {
  color: var(--ny-color-title);
  font-size: var(--ny-font-section-size);
  font-weight: 800;
}

.records-page__toolbar :deep(.record-date-filter) {
  width: 196rpx;
  flex: 0 0 196rpx;
  margin: 0;
}

.records-page__toolbar :deep(.record-date-filter__bar) {
  min-height: 64rpx;
  border: 0;
  border-radius: var(--ny-radius-control);
  background: var(--ny-color-filter-bg);
  padding: 0 14rpx;
}

.records-page__toolbar :deep(.record-date-filter__month) {
  font-size: var(--ny-font-secondary-size);
  white-space: nowrap;
}

.records-page__runtime-panel {
  margin-top: 20rpx;
}

.records-page__state {
  margin: 24rpx var(--ny-page-padding-x) 0;
}

.records-page__state:deep(.runtime-state--illustrated-empty) {
  margin-top: 0;
}

.records-page__empty {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  margin: 20rpx var(--ny-page-padding-x) 0;
  padding: 24rpx;
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.records-page__group {
  display: flex;
  flex-direction: column;
  gap: var(--records-list-gap);
  margin: var(--records-list-gap) var(--ny-page-padding-x) 0;
}

.records-page__date-group {
  display: flex;
  flex-direction: column;
  gap: var(--records-list-gap);
}

.records-page__load-more {
  display: flex;
  justify-content: center;
  margin: 32rpx var(--ny-page-padding-x) 20rpx;
  color: var(--ny-color-text-muted);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.records-page__date-title {
  color: var(--ny-color-text-muted);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.records-page__empty-title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-secondary-size);
  font-weight: 800;
  line-height: var(--ny-font-secondary-line);
}

.records-page__empty-meta {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.ny-large-text.records-page .records-page__group {
  margin-top: var(--records-list-gap);
}

.ny-large-text.records-page .records-page__empty {
  gap: 20rpx;
  border-radius: 36rpx;
  padding: 36rpx 32rpx;
}

</style>
