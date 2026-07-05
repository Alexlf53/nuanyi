<script setup lang="ts">
import StatusBadge from '@/components/StatusBadge.vue';
import type { DisabilityCertificationPendingViewModel } from '@/types/models';

defineProps<{
  view: DisabilityCertificationPendingViewModel;
}>();
</script>

<template>
  <view class="certification-status-hero ny-card">
    <view class="certification-status-hero__head">
      <view class="certification-status-hero__copy">
        <text class="certification-status-hero__eyebrow">账号资质</text>
        <text class="certification-status-hero__title">{{ view.title }}</text>
      </view>
      <StatusBadge :text="view.status.label" :tone="view.status.tone" />
    </view>
    <text class="certification-status-hero__desc">{{ view.description }}</text>
    <text class="certification-status-hero__value">{{ view.valueText }}</text>
    <text class="certification-status-hero__source">状态来源：{{ view.status.sourceText }}</text>
  </view>
</template>

<style scoped lang="scss">
.certification-status-hero {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 20rpx;
  padding: 32rpx;
}

.certification-status-hero__head {
  display: flex;
  min-width: 0;
  align-items: flex-start;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 24rpx;
}

.certification-status-hero__copy {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 8rpx;
}

.certification-status-hero__eyebrow {
  color: var(--ny-color-primary);
  font-size: var(--ny-font-assist-size);
  font-weight: 800;
  line-height: var(--ny-font-assist-line);
}

.certification-status-hero__title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-title-size);
  font-weight: 900;
  line-height: var(--ny-font-title-line);
}

.certification-status-hero__desc,
.certification-status-hero__value,
.certification-status-hero__source {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
  overflow-wrap: anywhere;
  word-break: break-word;
}

.certification-status-hero__value {
  color: var(--ny-color-title);
  font-weight: 700;
}

.certification-status-hero__source {
  color: var(--ny-color-text-muted);
}

:global(.ny-large-text.disability-cert-page) .certification-status-hero {
  border-radius: 40rpx;
  padding: 40rpx 32rpx;
}

:global(.ny-large-text.disability-cert-page) .certification-status-hero__head {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}
</style>
