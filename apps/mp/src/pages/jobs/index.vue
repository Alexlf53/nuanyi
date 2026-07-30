<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import { onLoad, onTabItemTap } from '@dcloudio/uni-app';
import JobHomeFilters, { type JobHomeSelectedCity } from '@/components/jobs/JobHomeFilters.vue';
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
  nearbyDependencyState,
  nearbyAvailable,
  refreshState,
  isLoadingMore,
  loadMoreFailed,
  runtimeState,
  runtimeMockVisible,
  runtimeCopy,
  setRuntimeState,
  handleRuntimeAction: runRuntimeAction,
  loadMore,
  refreshFromPullDown,
  syncNearbyDependency,
  selectExpectation,
  retryExpectations,
  applyExpectations,
  applyQuery,
  dispose
} = useJobsHomeController();
const selectedCity = ref<JobHomeSelectedCity>();

function handleCitySelection(data: JobHomeSelectedCity) {
  selectedCity.value = data;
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

async function handleExpectationSelect(expectationId: string) {
  if (requireMiniappLogin('/pages/jobs/index')) {
    await selectExpectation(expectationId);
    if (expectations.value.some((item) => item.id === expectationId && item.isCurrent)) {
      selectedCity.value = undefined;
    }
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
    loadMore();
  }
}

function handleRuntimeAction() {
  if (requireMiniappLogin('/pages/jobs/index')) {
    runRuntimeAction();
  }
}

function handleClearAllQuery() {
  selectedCity.value = undefined;
  applyQuery({ sort: 'recommended' });
}

function handleAddressUpdated() {
  syncNearbyDependency();
}

onLoad(() => {
  uni.$on('jobs-city-selection-applied', handleCitySelection);
  uni.$on('jobs-filter-selection-applied', handleFilterSelection);
  uni.$on('jobs-query-clear-all', handleClearAllQuery);
  uni.$on('jobs-expectations-updated', handleExpectationsUpdated);
  uni.$on('jobs-address-updated', handleAddressUpdated);
});

onTabItemTap(() => {
  requireMiniappLogin('/pages/jobs/index');
});

onBeforeUnmount(() => {
  dispose();
  uni.$off('jobs-city-selection-applied', handleCitySelection);
  uni.$off('jobs-filter-selection-applied', handleFilterSelection);
  uni.$off('jobs-query-clear-all', handleClearAllQuery);
  uni.$off('jobs-expectations-updated', handleExpectationsUpdated);
  uni.$off('jobs-address-updated', handleAddressUpdated);
});

</script>

<template>
  <view class="ny-page jobs-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <JobHomeFilters
      :query="activeQuery"
      :large="largeTextEnabled"
      :expectations="expectations"
      :expectation-state="expectationState"
      :expectation-error="expectationError"
      :expectation-action-pending="expectationActionPending"
      :nearby-dependency-state="nearbyDependencyState"
      :nearby-available="nearbyAvailable"
      :selected-city="selectedCity"
      @apply="handleQueryApply"
      @select-expectation="handleExpectationSelect"
      @retry-expectations="handleExpectationsRetry"
      @refresh="refreshFromPullDown"
    />

    <scroll-view
      class="jobs-page__scroll"
      scroll-y
      refresher-enabled
      refresher-default-style="none"
      :refresher-triggered="refreshState === 'loading'"
      @refresherrefresh="refreshFromPullDown"
      @scrolltolower="loadMore"
    >
      <view class="jobs-page__list-stage" :class="{ 'is-refreshing': refreshState !== 'idle' }">
        <view v-if="refreshState !== 'idle'" class="jobs-page__refresh-feedback" role="status" :aria-label="refreshState === 'loading' ? '正在刷新职位列表' : '职位刷新成功'">
          <view v-if="refreshState === 'loading'" class="jobs-page__refresh-dots" aria-hidden="true">
            <view class="jobs-page__refresh-dot" />
            <view class="jobs-page__refresh-dot" />
            <view class="jobs-page__refresh-dot" />
          </view>
          <text v-else>职位刷新成功</text>
        </view>
        <RuntimeMockPanel class="jobs-page__runtime-panel" :visible="runtimeMockVisible" :value="runtimeState" label="职位列表" @change="setRuntimeState" />

        <JobListSection
          :jobs="homeData.jobListScene.items"
          :large="largeTextEnabled"
          :loading-more="isLoadingMore"
          :load-more-failed="loadMoreFailed"
          :show-end="homeData.jobListScene.items.length > 0 && !homeData.hasMore"
          :runtime-copy="runtimeCopy"
          @load-more-retry="handleLoadMoreRetry"
          @runtime-action="handleRuntimeAction"
        />
      </view>
    </scroll-view>
  </view>
</template>

<style scoped lang="scss">
.jobs-page {
  --jobs-list-gap: var(--ny-space-3);

  display: flex;
  height: 100vh;
  flex-direction: column;
  padding-bottom: 0 !important;
  background: var(--ny-color-page-bg);
}

.jobs-page__scroll {
  min-height: 0;
  flex: 1;
}

.jobs-page__list-stage {
  position: relative;
}

.jobs-page__list-stage.is-refreshing {
  padding-top: 64rpx;
}

.jobs-page__refresh-feedback {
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


.jobs-page.ny-large-text .jobs-page__runtime-panel {
  margin: 16rpx 24rpx 0;
}

@keyframes jobs-page-refresh-dot {
  0%, 60%, 100% { opacity: 0.35; transform: scale(0.8); }
  30% { opacity: 1; transform: scale(1); }
}

</style>
