<script setup lang="ts">
import type { DisabilityCertificationPendingViewModel } from '@/types/models';

defineProps<{
  material: DisabilityCertificationPendingViewModel['requiredMaterials'][number];
}>();

const emit = defineEmits<{
  (event: 'action', material: DisabilityCertificationPendingViewModel['requiredMaterials'][number]): void;
}>();
</script>

<template>
  <view class="certification-material-state">
    <text class="certification-material-state__badge">{{ material.stateText }}</text>
    <text class="certification-material-state__availability">{{ material.availabilityText }}</text>
    <text class="certification-material-state__future">{{ material.futureText }}</text>
    <button
      class="ny-plain-button certification-material-state__action"
      :aria-label="`${material.label}${material.actionText}`"
      :aria-disabled="material.actionDisabled ? 'true' : 'false'"
      :class="{ 'certification-material-state__action--disabled': material.actionDisabled }"
      @tap="emit('action', material)"
    >
      {{ material.actionText }}
    </button>
  </view>
</template>

<style scoped lang="scss">
.certification-material-state {
  display: flex;
  max-width: 280rpx;
  min-width: 188rpx;
  flex-shrink: 0;
  flex-direction: column;
  align-items: flex-end;
  gap: 8rpx;
  text-align: right;
}

.certification-material-state__badge {
  border-radius: var(--ny-radius-pill);
  background: var(--ny-color-warning-bg);
  color: var(--ny-color-warning);
  font-size: var(--ny-font-tag-size);
  font-weight: 800;
  line-height: var(--ny-font-tag-line);
  padding: 4rpx 16rpx;
}

.certification-material-state__availability,
.certification-material-state__future {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-tag-size);
  line-height: var(--ny-font-tag-line);
  overflow-wrap: anywhere;
  word-break: break-word;
}

.certification-material-state__future {
  color: var(--ny-color-text-muted);
}

.certification-material-state__action {
  display: flex;
  min-width: 144rpx;
  min-height: 72rpx;
  align-items: center;
  justify-content: center;
  border-color: var(--ny-color-border);
  color: var(--ny-color-primary);
  font-size: var(--ny-font-tag-size);
  font-weight: 800;
  line-height: var(--ny-font-tag-line);
  padding: 8rpx 20rpx;
  text-align: center;
}

.certification-material-state__action--disabled {
  color: var(--ny-color-text-disabled);
}

:global(.ny-large-text.disability-cert-page) .certification-material-state {
  max-width: 100%;
  align-items: flex-start;
  text-align: left;
}

:global(.ny-large-text.disability-cert-page) .certification-material-state__action {
  min-height: 80rpx;
}
</style>
