<script setup lang="ts">
import EntityAvatar from '@/components/EntityAvatar.vue';
import StatusBadge from '@/components/StatusBadge.vue';
import type { ApplicationRecord } from '@/types/models';

defineProps<{
  application: ApplicationRecord;
}>();
</script>

<template>
  <view class="application-summary-card ny-card">
    <view class="application-summary-card__headline">
      <EntityAvatar
        :image-url="application.job.companyLogoUrl"
        kind="company"
        :name="application.job.companyName"
        shape="rounded"
        size="medium"
      />
      <view class="application-summary-card__title-group">
        <text class="application-summary-card__title">{{ application.job.title }}</text>
        <text class="application-summary-card__meta">{{ application.job.companyName }} · {{ application.job.workDistrict }}</text>
      </view>
      <text class="application-summary-card__salary">{{ application.job.salaryRange }}</text>
    </view>
    <text class="application-summary-card__summary">当前进度：{{ application.statusText }}</text>
    <text v-if="application.interview?.time" class="application-summary-card__interview-summary">
      面试结果：{{ application.interview.statusView.label }} · {{ application.interview.time }}
    </text>
    <view class="application-summary-card__status">
      <StatusBadge :text="application.statusText" :tone="application.statusTone" />
      <text class="application-summary-card__time">最新同步 {{ application.updatedAt }} · 首次投递于 {{ application.submittedAt }}</text>
    </view>
  </view>
</template>

<style scoped lang="scss">
.application-summary-card {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  padding: 32rpx;
}

.application-summary-card__headline,
.application-summary-card__status {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
}

.application-summary-card__title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-title-size);
  font-weight: 900;
  line-height: var(--ny-font-title-line);
}

.application-summary-card__title-group {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 6rpx;
}

.application-summary-card__salary {
  flex-shrink: 0;
  color: var(--ny-color-primary);
  font-size: var(--ny-font-job-salary-size);
  font-weight: 900;
  line-height: var(--ny-font-job-salary-line);
}

.application-summary-card__meta,
.application-summary-card__summary,
.application-summary-card__interview-summary,
.application-summary-card__time {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.application-summary-card__summary {
  color: var(--ny-color-title);
  font-weight: 800;
}

.application-summary-card__interview-summary {
  color: var(--ny-color-text-primary);
}

.application-summary-card__time {
  color: var(--ny-color-text-muted);
}

:global(.ny-large-text.application-detail) .application-summary-card {
  gap: 32rpx;
  padding: 48rpx 36rpx;
}

:global(.ny-large-text.application-detail) .application-summary-card__headline,
:global(.ny-large-text.application-detail) .application-summary-card__status {
  align-items: flex-start;
  flex-direction: column;
  flex-wrap: wrap;
}

:global(.ny-large-text.application-detail) .application-summary-card__title,
:global(.ny-large-text.application-detail) .application-summary-card__salary {
  flex-basis: 100%;
}

:global(.ny-large-text.application-detail) .application-summary-card__salary {
  text-align: left;
}
</style>
