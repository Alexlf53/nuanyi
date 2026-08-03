<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import { onHide, onLoad, onShow, onTabItemTap } from '@dcloudio/uni-app';
import InterviewArrangementDialog from '@/components/applications/InterviewArrangementDialog.vue';
import RecordCard from '@/components/records/RecordCard.vue';
import RecordDateFilter from '@/components/records/RecordDateFilter.vue';
import RecordTabs from '@/components/records/RecordTabs.vue';
import RuntimeState from '@/components/RuntimeState.vue';
import { getRecordData } from '@/adapters/application-adapter';
import { requireMiniappLogin } from '@/adapters/miniapp-auth-gate';
import { navigateToMiniappPage } from '@/adapters/mp-navigation';
import { useLargeText } from '@/composables/useLargeText';
import { getApplicationDetailUrl, recordTabs, type RecordTab } from './record-view';
import { createRecordRefreshFeedback } from './record-refresh-feedback';
import { useRecordCenterController } from './useRecordCenterController';
import { acceptInterviewInvitation, rejectInterviewInvitation } from '@/adapters/interview-adapter';
import type { ApplicationRecord } from '@/types/models';
import type { InterviewAction } from '@/pages/applications/application-detail-view';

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
const refreshFeedback = createRecordRefreshFeedback();
const interviewArrangement = ref<ApplicationRecord>();
const interviewActionSubmitting = ref<InterviewAction | ''>('');
let refreshSuccessTimer: ReturnType<typeof setTimeout> | undefined;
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
  if (refreshSuccessTimer) {
    clearTimeout(refreshSuccessTimer);
    refreshSuccessTimer = undefined;
  }
  refreshFeedback.reset();
});

function loadMoreRecords() {
  if (activeTab.value === '面试') {
    void loadMoreInterviewRecords();
    return;
  }

  void loadMoreApplicationRecords();
}

function openDetail(applicationId: string) {
  navigateToMiniappPage(getApplicationDetailUrl(applicationId));
}

function openInterviewArrangement(application: ApplicationRecord) {
  interviewArrangement.value = application;
}

function closeInterviewArrangement() {
  interviewArrangement.value = undefined;
}

async function submitInterviewAction(action: InterviewAction) {
  const application = interviewArrangement.value;
  const interview = application?.interview;
  if (!application || !interview || interviewActionSubmitting.value) return;

  interviewActionSubmitting.value = action;
  const result = action === 'accept'
    ? await acceptInterviewInvitation(application.id, interview.interviewId)
    : await rejectInterviewInvitation(application.id, interview.interviewId);
  interviewActionSubmitting.value = '';

  if (result.source === 'api') {
    recordData.value = getRecordData();
    closeInterviewArrangement();
    uni.$emit('records-data-changed');
  }

  uni.showToast({ title: result.message, icon: 'none' });
}

function changeTab(tab: RecordTab) {
  if (tab === activeTab.value) return;
  activeTab.value = tab;
  void refreshRecords();
}

function refreshRecords() {
  return refreshRecordData({ preserveContent: hasLoadedRecords.value });
}

async function refreshFromPullDown() {
  refreshFeedback.start();
  const result = await refreshRecordData({ preserveContent: hasLoadedRecords.value });
  refreshFeedback.finish(result.source);
  if (result.source === 'api') {
    refreshSuccessTimer = setTimeout(() => refreshFeedback.reset(), 1500);
  }
}

function applyDateRange(range: { startDate?: string; endDate?: string }) {
  void updateDateRange(range);
}

</script>

<template>
  <view class="ny-page records-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <view class="records-page__toolbar">
      <RecordTabs :active-tab="activeTab" :tabs="tabs" @change="changeTab" />
      <view class="records-page__toolbar-actions">
        <RecordDateFilter :range="dateRange" @change="applyDateRange" />
        <button class="records-page__refresh-control" aria-label="刷新记录列表" @tap="refreshFromPullDown">
          <view class="records-page__refresh-icon" aria-hidden="true" />
        </button>
      </view>
    </view>

    <scroll-view
      class="records-page__scroll"
      scroll-y
      refresher-enabled
      refresher-default-style="none"
      :refresher-triggered="refreshFeedback.state.value === 'loading'"
      @refresherrefresh="refreshFromPullDown"
      @scrolltolower="loadMoreRecords"
    >
      <view class="records-page__list-stage" :class="{ 'is-refreshing': refreshFeedback.state.value !== 'idle' }">
        <view v-if="refreshFeedback.state.value !== 'idle'" class="records-page__refresh-feedback" role="status" :aria-label="refreshFeedback.state.value === 'loading' ? '正在刷新记录列表' : '记录刷新成功'">
          <view v-if="refreshFeedback.state.value === 'loading'" class="records-page__refresh-dots" aria-hidden="true">
            <view class="records-page__refresh-dot" />
            <view class="records-page__refresh-dot" />
            <view class="records-page__refresh-dot" />
          </view>
          <text v-else>记录刷新成功</text>
        </view>

        <view v-if="recordLoading && !hasLoadedRecords" role="status" aria-label="正在同步记录" />
        <RuntimeState v-else-if="errorCopy" class="records-page__state" :copy="errorCopy" @action="refreshRecords" />
        <RuntimeState v-else-if="emptyCopy" class="records-page__state" :copy="emptyCopy" illustrated-empty />

        <view v-else-if="!recordNotice" class="records-page__group" role="list" :aria-label="`${activeTab}记录`">
          <view v-for="group in recordDateGroups" :key="group.key" class="records-page__date-group">
            <text class="records-page__date-title">{{ group.title }}</text>
            <RecordCard
              v-for="item in group.items"
              :key="item.record.id"
              :item="item.record"
              :show-interview-arrangement="activeTab === '面试' && item.record.interview?.status === 'pending_confirmation'"
              @tap="openDetail(item.record.id)"
              @view-interview="openInterviewArrangement(item.record)"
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
    </scroll-view>
    <InterviewArrangementDialog
      v-if="interviewArrangement"
      :application="interviewArrangement"
      :submitting-action="interviewActionSubmitting"
      @accept="submitInterviewAction('accept')"
      @close="closeInterviewArrangement"
      @reject="submitInterviewAction('reject')"
    />
  </view>
</template>

<style scoped lang="scss">
.records-page {
  --records-list-gap: var(--ny-space-3);

  display: flex;
  height: 100vh;
  flex-direction: column;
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

.records-page__toolbar-actions {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 12rpx;
}

.records-page__refresh-control {
  display: flex;
  width: 56rpx;
  height: 56rpx;
  align-items: center;
  justify-content: center;
  border-radius: var(--ny-radius-control);
  background: var(--ny-color-filter-bg);
  color: var(--ny-color-text-secondary);
  padding: 0;
}

.records-page__refresh-control::after {
  border: 0;
}

.records-page__refresh-icon {
  position: relative;
  width: 29rpx;
  height: 29rpx;
  border: 4rpx solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
}

.records-page__refresh-icon::after {
  position: absolute;
  top: 0;
  right: -4rpx;
  width: 10rpx;
  height: 10rpx;
  border-top: 4rpx solid currentColor;
  border-right: 4rpx solid currentColor;
  content: '';
  transform: rotate(108deg);
}

.records-page__scroll {
  min-height: 0;
  flex: 1;
}

.records-page__list-stage {
  position: relative;
}

.records-page__list-stage.is-refreshing {
  padding-top: 64rpx;
}

.records-page__refresh-feedback {
  display: flex;
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  height: 64rpx;
  align-items: center;
  justify-content: center;
  background: var(--ny-color-page-bg);
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.records-page__refresh-dots {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.records-page__refresh-dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  background: #C8CDD1;
  animation: records-page-refresh-dot 1s ease-in-out infinite;
}

.records-page__refresh-dot:nth-child(2) { animation-delay: 0.16s; }
.records-page__refresh-dot:nth-child(3) { animation-delay: 0.32s; }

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

@keyframes records-page-refresh-dot {
  0%, 60%, 100% { opacity: 0.35; transform: scale(0.8); }
  30% { opacity: 1; transform: scale(1); }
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
