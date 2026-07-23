<script setup lang="ts">
import { onBeforeUnmount } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import JobHomeFilters from '@/components/jobs/JobHomeFilters.vue';
import JobListSection from '@/components/jobs/JobListSection.vue';
import RuntimeMockPanel from '@/components/RuntimeMockPanel.vue';
import { useLargeText } from '@/composables/useLargeText';
import { requireMiniappLogin } from '@/adapters/miniapp-auth-gate';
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
  isLoadingMore,
  loadMoreFailed,
  refreshFeedbackState,
  runtimeState,
  runtimeMockVisible,
  runtimeCopy,
  setRuntimeState,
  handleRuntimeAction: runRuntimeAction,
  retryLoadMoreJobs,
  selectExpectation,
  retryExpectations,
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
  applyQuery({ sort: 'recommended' });
}

onLoad(() => {
  uni.$on('jobs-city-selection-applied', handleCitySelection);
  uni.$on('jobs-filter-selection-applied', handleFilterSelection);
  uni.$on('jobs-query-clear-all', handleClearAllQuery);
});

onBeforeUnmount(() => {
  dispose();
  uni.$off('jobs-city-selection-applied', handleCitySelection);
  uni.$off('jobs-filter-selection-applied', handleFilterSelection);
  uni.$off('jobs-query-clear-all', handleClearAllQuery);
});

function openJob(jobId: string) {
  uni.navigateTo({ url: `/pages/jobs/detail?id=${jobId}` });
}

</script>

<template>
  <view class="ny-page jobs-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <JobHomeFilters
      :query="activeQuery"
      :expectations="expectations"
      :expectation-state="expectationState"
      :expectation-error="expectationError"
      :expectation-action-pending="expectationActionPending"
      :nearby-available="nearbyAvailable"
      @apply="handleQueryApply"
      @select-expectation="handleExpectationSelect"
      @retry-expectations="handleExpectationsRetry"
    />

    <view
      class="jobs-page__refresh-feedback"
      :class="{
        'is-visible': refreshFeedbackState !== 'idle',
        'is-loading': refreshFeedbackState === 'loading',
        'is-updated': refreshFeedbackState === 'updated'
      }"
    >
      <view v-if="refreshFeedbackState === 'loading'" class="jobs-page__refresh-loading">
        <view class="jobs-page__refresh-spinner" />
      </view>
      <text v-else-if="refreshFeedbackState === 'updated'" class="jobs-page__refresh-text">职位已更新</text>
    </view>

    <text v-if="!runtimeCopy" class="jobs-page__hint">先看岗位要求和工作地点，再决定要不要继续投递。</text>

    <RuntimeMockPanel class="jobs-page__runtime-panel" :visible="runtimeMockVisible" :value="runtimeState" label="职位列表" @change="setRuntimeState" />

    <JobListSection
      :jobs="homeData.jobListScene.items"
      :large="largeTextEnabled"
      :loading-more="isLoadingMore"
      :load-more-failed="loadMoreFailed"
      :runtime-copy="runtimeCopy"
      @job-tap="openJob"
      @load-more-retry="handleLoadMoreRetry"
      @runtime-action="handleRuntimeAction"
    />
  </view>
</template>

<style scoped lang="scss">
.jobs-page {
  --jobs-list-gap: var(--ny-space-3);
  --jobs-list-top-gap: 8rpx;

  background: var(--ny-color-page-bg);
}

.jobs-page__refresh-feedback {
  display: flex;
  height: 0;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: var(--ny-color-page-bg);
  transition: height 0.2s ease;
}

.jobs-page__refresh-feedback.is-visible {
  height: 92rpx;
}

.jobs-page__refresh-loading {
  display: flex;
  align-items: center;
  justify-content: center;
}

.jobs-page__refresh-spinner {
  width: 48rpx;
  height: 48rpx;
  border: 5rpx solid rgba(16, 167, 163, 0.2);
  border-top-color: var(--ny-color-primary);
  border-radius: 999rpx;
  animation: jobs-page-refresh-spin 0.8s linear infinite;
}

.jobs-page__refresh-text {
  color: var(--ny-color-primary);
  font-size: var(--ny-font-secondary-size);
  font-weight: 700;
  line-height: var(--ny-font-secondary-line);
}

.jobs-page__hint {
  display: block;
  padding: 0 var(--ny-page-padding-x);
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.jobs-page__runtime-panel {
  margin: 12rpx var(--ny-page-padding-x) 0;
}

:global(.ny-large-text.jobs-page) {
  --jobs-list-top-gap: 12rpx;
}

:global(.ny-large-text.jobs-page) .jobs-page__refresh-feedback.is-visible {
  height: 108rpx;
}

:global(.ny-large-text.jobs-page) .jobs-page__refresh-spinner {
  width: 56rpx;
  height: 56rpx;
}

:global(.ny-large-text.jobs-page) .jobs-page__refresh-text {
  font-size: 32rpx;
  line-height: 46rpx;
}

:global(.ny-large-text.jobs-page) .jobs-page__runtime-panel {
  margin: 16rpx 24rpx 0;
}

@keyframes jobs-page-refresh-spin {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}
</style>
