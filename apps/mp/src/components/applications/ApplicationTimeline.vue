<script setup lang="ts">
import type { ApplicationRecord } from '@/types/models';

defineProps<{
  timeline: ApplicationRecord['timeline'];
}>();
</script>

<template>
  <view class="application-timeline ny-card">
    <text class="ny-section-title">进度时间线</text>
    <text v-if="timeline.length" class="application-timeline__summary">当前进度：{{ timeline[0].statusText }}</text>
    <view v-for="item in timeline" :key="item.id" class="application-timeline__item">
      <view class="application-timeline__dot" />
      <view class="application-timeline__copy">
        <text class="application-timeline__title">{{ item.statusText }}</text>
        <text class="application-timeline__meta">{{ item.time }} · {{ item.sourceText }}</text>
        <text class="application-timeline__body">{{ item.remark }}</text>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.application-timeline {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  padding: 32rpx;
}

.application-timeline__item {
  display: flex;
  gap: 18rpx;
}

.application-timeline__dot {
  width: 18rpx;
  height: 18rpx;
  flex-shrink: 0;
  margin-top: 14rpx;
  border-radius: var(--ny-radius-pill);
  background: var(--ny-color-primary);
}

.application-timeline__copy {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 8rpx;
}

.application-timeline__title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-secondary-size);
  font-weight: 800;
  line-height: var(--ny-font-secondary-line);
}

.application-timeline__summary {
  color: var(--ny-color-title);
  font-size: var(--ny-font-assist-size);
  font-weight: 800;
  line-height: var(--ny-font-assist-line);
}

.application-timeline__meta,
.application-timeline__body {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

:global(.ny-large-text.application-detail) .application-timeline {
  gap: 32rpx;
  padding: 48rpx 36rpx;
}

:global(.ny-large-text.application-detail) .application-timeline__item {
  gap: 24rpx;
}
</style>
