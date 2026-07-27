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
  isLoadingMore,
  loadMoreFailed,
  runtimeState,
  runtimeMockVisible,
  runtimeCopy,
  setRuntimeState,
  handleRuntimeAction: runRuntimeAction,
  retryLoadMoreJobs,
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

:global(.ny-large-text.jobs-page) .jobs-page__runtime-panel {
  margin: 16rpx 24rpx 0;
}

</style>
