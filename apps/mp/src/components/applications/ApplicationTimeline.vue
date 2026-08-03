<script setup lang="ts">
import type { ApplicationRecord } from '@/types/models';

defineProps<{
  timeline: ApplicationRecord['timeline'];
}>();

defineEmits<{
  viewInvitation: [];
}>();
</script>

<template>
  <view class="application-timeline">
    <text class="ny-section-title">进度时间线</text>
    <view v-for="item in timeline" :key="item.id" class="application-timeline__item">
      <view class="application-timeline__dot" />
      <view class="application-timeline__copy">
        <view class="application-timeline__title-row">
          <text class="application-timeline__title">{{ item.statusText }}</text>
          <button v-if="item.hasInvitationView" class="application-timeline__view-invitation" aria-label="查看面试安排" @tap="$emit('viewInvitation')">查看</button>
        </view>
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

.application-timeline__title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.application-timeline__view-invitation {
  flex: 0 0 auto;
  margin: 0;
  border: 0;
  background: transparent;
  color: var(--ny-color-primary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
  padding: 0;
}

.application-timeline__view-invitation::after {
  border: 0;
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
