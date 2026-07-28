<script setup lang="ts">
import { onBeforeUnmount } from 'vue';
import JobListSection from '@/components/jobs/JobListSection.vue';
import { useLargeText } from '@/composables/useLargeText';
import { navigateToMiniappPage } from '@/adapters/mp-navigation';
import { useJobSearchController } from './useJobSearchController';

const { largeTextEnabled } = useLargeText();
const {
  homeData,
  inputKeyword,
  runtimeCopy,
  isLoadingMore,
  loadMoreFailed,
  submitSearch,
  clearSearch,
  retryLoadMoreSearchResults,
  handleRuntimeAction,
  dispose
} = useJobSearchController();

onBeforeUnmount(() => {
  dispose();
});

function openJob(jobId: string) {
  navigateToMiniappPage(`/pages/jobs/detail?id=${jobId}`);
}

</script>

<template>
  <view class="ny-page job-search-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <view class="job-search-page__search-row" role="search">
      <input
        v-model="inputKeyword"
        class="job-search-page__input"
        aria-label="搜索职位关键词"
        placeholder="输入职位、技能或公司"
        confirm-type="search"
        @confirm="submitSearch"
      />
      <button v-if="inputKeyword" class="job-search-page__clear" aria-label="清空搜索关键词" @tap="clearSearch">清空</button>
      <button class="job-search-page__submit" aria-label="提交职位搜索" @tap="submitSearch">搜索</button>
    </view>

    <JobListSection
      :jobs="homeData.jobListScene.items"
      :large="largeTextEnabled"
      :loading-more="isLoadingMore"
      :load-more-failed="loadMoreFailed"
      :show-end="homeData.jobListScene.items.length > 0 && !homeData.hasMore"
      :runtime-copy="runtimeCopy"
      @job-tap="openJob"
      @load-more-retry="retryLoadMoreSearchResults"
      @runtime-action="handleRuntimeAction"
    />
  </view>
</template>

<style scoped lang="scss">
.job-search-page {
  min-height: 100vh;
  background: var(--ny-color-page-bg);
}

.job-search-page__clear,
.job-search-page__submit {
  min-height: 72rpx;
  border: 0;
  border-radius: var(--ny-radius-control);
  font-size: var(--ny-font-assist-size);
  font-weight: 700;
  line-height: var(--ny-font-assist-line);
}

.job-search-page__search-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 16rpx var(--ny-page-padding-x) 12rpx;
  background: var(--ny-color-card-bg);
}

.job-search-page__input {
  min-width: 0;
  height: 76rpx;
  flex: 1;
  border: 1rpx solid var(--ny-color-border);
  border-radius: var(--ny-radius-control);
  background: var(--ny-color-filter-bg);
  color: var(--ny-color-title);
  font-size: var(--ny-font-body-size);
  line-height: var(--ny-font-body-line);
  padding: 0 22rpx;
}

.job-search-page__clear {
  background: var(--ny-color-filter-bg);
  color: var(--ny-color-text-secondary);
  padding: 0 18rpx;
}

.job-search-page__submit {
  background: var(--ny-color-primary);
  color: #fff;
  padding: 0 24rpx;
}

:global(.ny-large-text.job-search-page) .job-search-page__input {
  height: 88rpx;
  font-size: 32rpx;
  line-height: 48rpx;
}

:global(.ny-large-text.job-search-page) .job-search-page__clear,
:global(.ny-large-text.job-search-page) .job-search-page__submit {
  min-height: 88rpx;
  font-size: 32rpx;
  line-height: 48rpx;
}
</style>
