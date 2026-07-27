<script setup lang="ts">
import { onBeforeUnmount } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import JobHomeFilters from '@/components/jobs/JobHomeFilters.vue';
import JobListSection from '@/components/jobs/JobListSection.vue';
import RuntimeMockPanel from '@/components/RuntimeMockPanel.vue';
import { useLargeText } from '@/composables/useLargeText';
import { requireMiniappLogin } from '@/adapters/miniapp-auth-gate';
import type { StoredJobExpectation } from '@/adapters/job-expectation-mapper';
import { useJobsHomeController } from './useJobsHomeController';

const { largeTextEnabled } = useLargeText();
const {
  homeData,
  activeQuery,
  expectations,
  expectationState,
  expectationError,
  expectationActionPending,
  nearbyAvailable,
  isRefreshing,
  refreshSuccessVisible,
  isLoadingMore,
  loadMoreFailed,
  runtimeState,
  runtimeMockVisible,
  runtimeCopy,
  setRuntimeState,
  handleRuntimeAction: runRuntimeAction,
  retryLoadMoreJobs,
  refreshFromPullDown,
  loadMoreFromScroll,
  selectExpectation,
  retryExpectations,
  applyExpectations,
  applyQuery,
  dispose
} = useJobsHomeController();

function handleCitySelection(data: { city?: string }) {
  applyQuery({ ...activeQuery.value, city: data.city });
}

function handleFilterSelection(data: {
  experienceRequirement?: string;
  educationRequirement?: string;
  salaryRange?: string;
  companyNature?: string;
  companySize?: string;
  disabilityType?: string;
  disabilityLevel?: string;
}) {
  applyQuery({ ...activeQuery.value, ...data });
}

function handleQueryApply(query: Parameters<typeof applyQuery>[0]) {
  if (requireMiniappLogin('/pages/jobs/index')) {
    applyQuery(query);
  }
}

function handleExpectationSelect(expectationId: string) {
  if (requireMiniappLogin('/pages/jobs/index')) {
    selectExpectation(expectationId);
  }
}

function handleExpectationsRetry() {
  if (requireMiniappLogin('/pages/jobs/index')) {
    retryExpectations();
  }
}

function handleExpectationsUpdated(data: StoredJobExpectation[]) {
  if (requireMiniappLogin('/pages/jobs/index')) {
    applyExpectations(data);
  }
}

function handleLoadMoreRetry() {
  if (requireMiniappLogin('/pages/jobs/index')) {
    retryLoadMoreJobs();
  }
}

function handleRuntimeAction() {
  if (requireMiniappLogin('/pages/jobs/index')) {
    runRuntimeAction();
  }
}

function handleClearAllQuery() {
  applyQuery({ sort: 'latest' });
}

onLoad(() => {
  uni.$on('jobs-city-selection-applied', handleCitySelection);
  uni.$on('jobs-filter-selection-applied', handleFilterSelection);
  uni.$on('jobs-query-clear-all', handleClearAllQuery);
  uni.$on('jobs-expectations-updated', handleExpectationsUpdated);
});

onBeforeUnmount(() => {
  dispose();
  uni.$off('jobs-city-selection-applied', handleCitySelection);
  uni.$off('jobs-filter-selection-applied', handleFilterSelection);
  uni.$off('jobs-query-clear-all', handleClearAllQuery);
  uni.$off('jobs-expectations-updated', handleExpectationsUpdated);
});

function openJob(jobId: string) {
  uni.navigateTo({ url: `/pages/jobs/detail?id=${jobId}` });
}

</script>

<template>
  <view class="ny-page jobs-page" :class="{ 'ny-large-text': largeTextEnabled, 'is-refreshing': isRefreshing || refreshSuccessVisible }">
    <JobHomeFilters
      :query="activeQuery"
      :expectations="expectations"
      :expectation-state="expectationState"
      :expectation-error="expectationError"
      :expectation-action-pending="expectationActionPending"
      :nearby-available="nearbyAvailable"
      :is-refreshing="isRefreshing"
      :refresh-success-visible="refreshSuccessVisible"
      @apply="handleQueryApply"
      @select-expectation="handleExpectationSelect"
      @retry-expectations="handleExpectationsRetry"
      @refresh="refreshFromPullDown"
    />

    <view class="jobs-page__refresh-bar" :class="{ 'is-loading': isRefreshing, 'is-success': refreshSuccessVisible }">
      <view v-if="isRefreshing" class="jobs-page__refresh-indicator" role="status" aria-label="正在刷新职位列表">
        <view class="jobs-page__refresh-dots" aria-hidden="true">
          <view class="jobs-page__refresh-dot" />
          <view class="jobs-page__refresh-dot" />
          <view class="jobs-page__refresh-dot" />
        </view>
      </view>
      <view v-else-if="refreshSuccessVisible" class="jobs-page__refresh-success" role="status" aria-live="polite">职位刷新成功</view>
    </view>

    <scroll-view
      class="jobs-page__scroll"
      scroll-y
      refresher-enabled
      refresher-default-style="none"
      :refresher-triggered="isRefreshing"
      @refresherrefresh="refreshFromPullDown"
      @scrolltolower="loadMoreFromScroll"
    >

      <RuntimeMockPanel class="jobs-page__runtime-panel" :visible="runtimeMockVisible" :value="runtimeState" label="职位列表" @change="setRuntimeState" />

      <JobListSection
        :jobs="homeData.jobListScene.items"
        :large="largeTextEnabled"
        top-gap="0"
        bottom-gap="calc(var(--ny-page-padding-bottom) + env(safe-area-inset-bottom))"
        :loading-more="isLoadingMore"
        :load-more-failed="loadMoreFailed"
        :runtime-copy="runtimeCopy"
        @job-tap="openJob"
        @load-more-retry="handleLoadMoreRetry"
        @runtime-action="handleRuntimeAction"
      />
    </scroll-view>
  </view>
</template>

<style scoped lang="scss">
.jobs-page {
  --jobs-list-gap: var(--ny-space-3);
  --jobs-list-top-gap: 8rpx;

  display: flex;
  height: 100vh;
  flex-direction: column;
  padding-bottom: 0 !important;
  background: var(--ny-color-page-bg);
}

.jobs-page__scroll {
  box-sizing: border-box;
  min-height: 0;
  flex: 1;
  width: 100%;
}

.jobs-page__refresh-indicator {
  display: flex;
  position: absolute;
  z-index: 1;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  align-items: center;
  justify-content: center;
}

.jobs-page__refresh-bar {
  position: relative;
  z-index: 5;
  display: flex;
  box-sizing: border-box;
  flex: 0 0 0;
  height: 0;
  min-height: 0;
  width: 100%;
  align-items: center;
  justify-content: flex-end;
  overflow: visible;
  padding: 0;
  background: var(--ny-color-page-bg);
}

.jobs-page__refresh-bar.is-loading,
.jobs-page__refresh-bar.is-success {
  flex-basis: 64rpx;
  height: 64rpx;
  min-height: 64rpx;
  justify-content: center;
}

.jobs-page__refresh-success {
  display: flex;
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  height: auto;
  align-items: center;
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  justify-content: center;
  line-height: 1;
  transform: none;
}

.jobs-page__refresh-dots {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.jobs-page__refresh-dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  background: #C8CDD1;
  animation: jobs-page-refresh-dot 1s ease-in-out infinite;
}

.jobs-page__refresh-dot:nth-child(2) { animation-delay: 0.16s; }
.jobs-page__refresh-dot:nth-child(3) { animation-delay: 0.32s; }

.jobs-page__runtime-panel {
  margin: 12rpx var(--ny-page-padding-x) 0;
}


:global(.ny-large-text.jobs-page) {
  --jobs-list-top-gap: 12rpx;
}

:global(.ny-large-text.jobs-page) .jobs-page__runtime-panel {
  margin: 16rpx 24rpx 0;
}

:global(.ny-large-text.jobs-page) .jobs-page__refresh-indicator {
  min-height: 0;
}

:global(.ny-large-text.jobs-page) .jobs-page__refresh-bar {
  height: 0;
  min-height: 0;
}

:global(.ny-large-text.jobs-page) .jobs-page__refresh-bar.is-loading,
:global(.ny-large-text.jobs-page) .jobs-page__refresh-bar.is-success {
  height: 64rpx;
  min-height: 64rpx;
}

:global(.ny-large-text.jobs-page) .jobs-page__refresh-success {
  height: 64rpx;
  line-height: 1;
  transform: none;
}

:global(.ny-large-text.jobs-page) .jobs-page__refresh-dot {
  width: 16rpx;
  height: 16rpx;
}


@keyframes jobs-page-refresh-dot {
  0%, 60%, 100% { opacity: 0.35; transform: scale(0.8); }
  30% { opacity: 1; transform: scale(1); }
}

</style>
