<script setup lang="ts">
defineProps<{
  gaps: string[];
  privacyHint: string;
}>();
</script>

<template>
  <view class="certification-capability-gaps ny-card">
    <text class="ny-section-title">后续能力</text>
    <view class="certification-capability-gaps__chips">
      <text v-for="gap in gaps" :key="gap" class="certification-capability-gaps__chip">{{ gap }}</text>
    </view>
    <text class="certification-capability-gaps__hint">{{ privacyHint }}</text>
  </view>
</template>

<style scoped lang="scss">
.certification-capability-gaps {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 20rpx;
  padding: 32rpx;
}

.certification-capability-gaps__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.certification-capability-gaps__chip {
  max-width: 100%;
  border-radius: var(--ny-radius-pill);
  background: var(--ny-color-filter-bg);
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-tag-size);
  font-weight: 700;
  line-height: var(--ny-font-tag-line);
  overflow-wrap: anywhere;
  padding: 8rpx 18rpx;
  word-break: break-word;
}

.certification-capability-gaps__hint {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
  overflow-wrap: anywhere;
  word-break: break-word;
}

:global(.ny-large-text.disability-cert-page) .certification-capability-gaps {
  border-radius: 40rpx;
  padding: 40rpx 32rpx;
}
</style>
