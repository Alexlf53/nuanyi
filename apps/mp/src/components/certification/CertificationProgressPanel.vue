<script setup lang="ts">
import StatusBadge from '@/components/StatusBadge.vue';
import type { DisabilityCertificationPendingViewModel } from '@/types/models';

defineProps<{
  status: DisabilityCertificationPendingViewModel['status'];
}>();
</script>

<template>
  <view class="certification-progress-panel ny-card">
    <view class="certification-progress-panel__title-row">
      <text class="ny-section-title">认证进度</text>
      <StatusBadge :text="status.label" :tone="status.tone" />
    </view>
    <text v-if="status.rejectReason" class="certification-progress-panel__reject-reason" role="alert">
      驳回原因：{{ status.rejectReason }}
    </text>
  </view>
</template>

<style scoped lang="scss">
.certification-progress-panel {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 20rpx;
  padding: 32rpx;
}

.certification-progress-panel__title-row {
  display: flex;
  min-width: 0;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
}

.certification-progress-panel__reject-reason {
  color: var(--ny-color-danger);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

:global(.ny-large-text.disability-cert-page) .certification-progress-panel {
  border-radius: 40rpx;
  padding: 40rpx 32rpx;
}

</style>
