<script setup lang="ts">
import JobCard from '@/components/JobCard.vue';
import RuntimeState from '@/components/RuntimeState.vue';
import type { JobSummary, RuntimeStateCopy } from '@/types/models';

defineProps<{
  jobs: JobSummary[];
  large: boolean;
  runtimeCopy?: RuntimeStateCopy;
  loadingMore?: boolean;
  loadMoreFailed?: boolean;
  showEnd?: boolean;
}>();

defineEmits<{
  loadMoreRetry: [];
  runtimeAction: [];
}>();

</script>

<template>
  <view class="job-list-section" :class="{ 'is-large': large }" role="list" aria-label="职位列表">
    <RuntimeState v-if="runtimeCopy" :copy="runtimeCopy" :illustrated-empty="runtimeCopy.state === 'empty'" @action="$emit('runtimeAction')" />
    <template v-else>
      <navigator
        v-for="job in jobs"
        :key="job.id"
        class="job-list-section__job-link"
        hover-class="none"
        :url="`/pages/jobs/detail?id=${encodeURIComponent(job.id)}`"
      >
        <JobCard :interactive="false" :job="job" :large="large" />
      </navigator>
      <view v-if="loadingMore || loadMoreFailed || showEnd" class="job-list-section__footer">
        <view v-if="loadingMore" class="job-list-section__loading" role="status" aria-label="正在加载更多职位">
          <view class="job-list-section__spinner" />
          <text class="job-list-section__footer-text">正在加载更多职位</text>
        </view>
        <view v-else-if="loadMoreFailed" class="job-list-section__failure" role="status" aria-label="更多职位加载失败">
          <text class="job-list-section__footer-text">更多职位加载失败，先保留当前列表，再稍后重试</text>
          <button class="ny-plain-button job-list-section__retry" aria-label="重试加载更多职位" @tap="$emit('loadMoreRetry')">重试加载更多</button>
        </view>
        <text v-else class="job-list-section__footer-text" role="status" aria-label="暂无更多职位">暂无更多职位</text>
      </view>
    </template>
  </view>
</template>

<style scoped lang="scss">
.job-list-section {
  display: flex;
  flex-direction: column;
  gap: var(--jobs-list-gap);
  background: var(--ny-color-page-bg);
  padding: 0 var(--ny-page-padding-x);
}

.job-list-section__job-link {
  display: block;
}

.job-list-section__footer,
.job-list-section__loading,
.job-list-section__failure {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
}

.job-list-section__footer {
  min-height: 72rpx;
  padding: 8rpx 0 12rpx;
}

.job-list-section__spinner {
  width: 28rpx;
  height: 28rpx;
  border: 4rpx solid rgba(16, 167, 163, 0.2);
  border-top-color: var(--ny-color-primary);
  border-radius: 999rpx;
  animation: job-list-section-spin 0.8s linear infinite;
}

.job-list-section__footer-text {
  color: var(--ny-color-text-muted);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.job-list-section__failure {
  flex-direction: column;
  gap: 16rpx;
  min-width: 0;
  text-align: center;
}

.job-list-section__retry {
  min-height: 88rpx;
  border: 1rpx solid var(--ny-color-primary);
  border-radius: var(--ny-radius-control);
  color: var(--ny-color-primary);
  font-size: var(--ny-font-secondary-size);
  font-weight: 700;
  line-height: var(--ny-font-secondary-line);
  padding: 0 28rpx;
}

.job-list-section.is-large {
  padding-right: 24rpx;
  padding-left: 24rpx;
}

.job-list-section.is-large .job-list-section__footer {
  min-height: 100rpx;
  padding: 12rpx 0 20rpx;
}

.job-list-section.is-large .job-list-section__loading,
.job-list-section.is-large .job-list-section__failure {
  align-items: stretch;
  flex-direction: column;
}

.job-list-section.is-large .job-list-section__spinner {
  width: 36rpx;
  height: 36rpx;
}

.job-list-section.is-large .job-list-section__footer-text {
  font-size: 30rpx;
  line-height: 44rpx;
}

.job-list-section.is-large .job-list-section__retry {
  min-height: 96rpx;
  font-size: 32rpx;
  line-height: 48rpx;
}

@keyframes job-list-section-spin {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}
</style>
