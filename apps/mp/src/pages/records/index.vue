<script setup lang="ts">
import { computed, ref } from 'vue';
import { onHide, onReachBottom, onShow, onTabItemTap } from '@dcloudio/uni-app';
import RecordCard from '@/components/records/RecordCard.vue';
import RecordDateFilter from '@/components/records/RecordDateFilter.vue';
import RecordTabs from '@/components/records/RecordTabs.vue';
import RuntimeState from '@/components/RuntimeState.vue';
import { getRecordData } from '@/adapters/application-adapter';
import { requireMiniappLogin } from '@/adapters/miniapp-auth-gate';
import { useLargeText } from '@/composables/useLargeText';
import { formatRecordMonth, getApplicationDetailUrl, recordTabs, type RecordTab } from './record-view';
import { useRecordCenterController } from './useRecordCenterController';

const activeTab = ref<RecordTab>('投递');
const tabs = recordTabs;
const { largeTextEnabled } = useLargeText();
const {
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
} = useRecordCenterController(activeTab);
const loadingCopy = { state: 'loading' as const, title: '正在同步记录', description: '正在读取投递和面试进展，请稍候。' };
const errorCopy = computed(() => recordNotice.value ? {
  state: 'error' as const,
  title: '记录暂时不可用',
  description: recordNotice.value,
  actionText: '重试',
} : undefined);
const emptyCopy = computed(() => !recordLoading.value && !recordNotice.value && activeScene.value.items.length === 0 ? {
  state: 'empty' as const,
  title: activeTab.value === '面试' ? '暂无面试安排' : '暂无投递记录',
  description: activeTab.value === '面试' ? '企业发起邀约后，这里会展示面试状态与安排。' : '完成投递后，这里会展示最新进展。',
} : undefined);
let refreshPromise: Promise<void> | undefined;

onShow(() => {
  if (!requireMiniappLogin('/pages/records/index')) {
    invalidateRecordRequests();
    return;
  }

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
  uni.navigateTo({ url: getApplicationDetailUrl(applicationId, focus) });
}

function openJob(jobId: string) {
  uni.navigateTo({ url: `/pages/jobs/detail?id=${jobId}` });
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
      <RecordTabs :active-tab="activeTab" :tabs="tabs" @change="(tab) => activeTab = tab" />
      <RecordDateFilter :range="dateRange" @change="applyDateRange" />
    </view>

    <RuntimeState v-if="recordLoading" class="records-page__state" :copy="loadingCopy" />
    <RuntimeState v-else-if="errorCopy" class="records-page__state" :copy="errorCopy" @action="refreshRecords" />
    <RuntimeState v-else-if="emptyCopy" class="records-page__state" :copy="emptyCopy" />

    <view v-else-if="!recordLoading && !recordNotice && activeTab === '全部'" class="records-page__group" role="list" aria-label="全部记录">
      <text class="records-page__date-title">全部记录</text>
      <RecordCard v-for="item in recordData.applicationScene.items" :key="`all-app-${item.id}`" :item="item" mode="application" @tap="openDetail(item.id)" />
      <RecordCard v-for="item in recordData.interviewScene.items" :key="`all-interview-${item.id}`" :item="item" mode="interview" @tap="openDetail(item.id, 'interview')" />
      <RecordCard v-for="item in recordData.browseScene.items" :key="`all-browse-${item.id}`" :item="item" mode="browse" @tap="openJob(item.job.id)" />
    </view>

    <view v-else-if="!recordLoading && !recordNotice && activeTab === '我看过'" class="records-page__group" role="list" aria-label="浏览记录">
      <text class="records-page__date-title">今天</text>
      <RecordCard v-for="item in recordData.browseScene.items" :key="item.id" :item="item" mode="browse" @tap="openJob(item.job.id)" />
    </view>

    <view v-else-if="!recordLoading && !recordNotice && activeTab === '投递'" class="records-page__group" role="list" aria-label="投递记录">
      <text class="records-page__date-title">{{ formatRecordMonth(dateRange) }}</text>
      <RecordCard v-for="item in recordData.applicationScene.items" :key="item.id" :item="item" mode="application" @tap="openDetail(item.id)" />
    </view>

    <view v-else-if="!recordLoading && !recordNotice" class="records-page__group" role="list" aria-label="面试记录">
      <text class="records-page__date-title">面试进展</text>
      <view v-if="recordData.interviewScene.items.length === 0" class="records-page__empty ny-card" role="status" aria-label="暂无面试安排">
        <text class="records-page__empty-title">暂未收到面试安排</text>
        <text class="records-page__empty-meta">企业发起邀约后，这里会展示面试状态与安排。</text>
      </view>
      <view v-for="group in interviewGroups" :key="group.key" class="records-page__interview-group">
        <text class="records-page__date-title">{{ group.title }}</text>
        <RecordCard v-for="item in group.items" :key="item.id" :item="item" mode="interview" @tap="openDetail(item.id, 'interview')" />
      </view>
    </view>

    <view
      v-if="(activeTab === '全部' || activeTab === '投递') && !recordLoading && !recordNotice"
      class="records-page__load-more"
      role="status"
      aria-live="polite"
    >
      <text v-if="applicationLoadingMore">正在加载更多投递记录</text>
      <button v-else-if="applicationLoadMoreFailed" class="ny-plain-button" aria-label="重新加载更多投递记录" @tap="loadMoreApplicationRecords">重新加载更多投递记录</button>
      <text v-else-if="!applicationPagination.hasMore">已加载全部投递记录</text>
    </view>

    <view v-if="activeTab === '面试' && !recordLoading && !recordNotice" class="records-page__load-more" role="status" aria-live="polite">
      <text v-if="interviewLoadingMore">正在加载更多面试记录</text>
      <button v-else-if="interviewLoadMoreFailed" class="ny-plain-button" aria-label="重新加载更多面试记录" @tap="loadMoreInterviewRecords">重新加载更多面试记录</button>
      <text v-else-if="!interviewPagination.hasMore">已加载全部面试记录</text>
    </view>
  </view>
</template>

<style scoped lang="scss">
.records-page {
  padding: 20rpx var(--ny-page-padding-x) 0;
}

.records-page__toolbar {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 16rpx;
}

.records-page__toolbar :deep(.record-tabs) {
  min-width: 0;
  flex: 1;
  margin-top: 0;
  padding-bottom: 12rpx;
  gap: 22rpx;
  overflow-x: auto;
}

.records-page__toolbar :deep(.record-tabs__tab) {
  min-width: 0;
  flex: 0 0 auto;
  height: 64rpx;
  font-size: var(--ny-font-secondary-size);
}

.records-page__toolbar :deep(.record-date-filter) {
  width: 208rpx;
  flex: 0 0 208rpx;
}

.records-page__toolbar :deep(.record-date-filter__bar) {
  min-height: 72rpx;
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
  margin-top: 24rpx;
}

.records-page__empty {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  margin-top: 20rpx;
  padding: 24rpx;
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.records-page__group {
  display: flex;
  flex-direction: column;
  gap: var(--ny-space-3);
  margin-top: var(--ny-space-3);
}

.records-page__interview-group {
  display: flex;
  flex-direction: column;
  gap: var(--ny-space-3);
}

.records-page__load-more {
  display: flex;
  justify-content: center;
  margin: 32rpx 0 20rpx;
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
  gap: var(--ny-space-3);
  margin-top: var(--ny-space-3);
}

.ny-large-text.records-page .records-page__empty {
  gap: 20rpx;
  border-radius: 36rpx;
  padding: 36rpx 32rpx;
}

</style>
