<script setup lang="ts">
import StatusBadge from '@/components/StatusBadge.vue';
import type { DisabilityCertificationPendingViewModel } from '@/types/models';

defineProps<{
  panels: DisabilityCertificationPendingViewModel['statePanels'];
}>();

const emit = defineEmits<{
  (event: 'primary', stateId: string): void;
  (event: 'secondary', stateId: string): void;
}>();
</script>

<template>
  <view class="certification-progress-panel ny-card">
    <text class="ny-section-title">认证进度</text>
    <view class="certification-progress-panel__states">
      <view
        v-for="state in panels"
        :key="state.id"
        class="certification-progress-panel__state"
        :class="{ 'certification-progress-panel__state--active': state.active }"
      >
        <view class="certification-progress-panel__state-head">
          <text class="certification-progress-panel__state-title">{{ state.title }}</text>
          <StatusBadge :text="state.label" :tone="state.tone" />
        </view>
        <text class="certification-progress-panel__state-desc">{{ state.description }}</text>
        <view class="certification-progress-panel__state-actions">
          <button class="ny-plain-button certification-progress-panel__state-action certification-progress-panel__state-action--primary" :aria-label="`${state.title}${state.primaryActionText}`" @tap="emit('primary', state.id)">
            {{ state.primaryActionText }}
          </button>
          <button class="ny-plain-button certification-progress-panel__state-action" :aria-label="`${state.title}${state.secondaryActionText}`" @tap="emit('secondary', state.id)">
            {{ state.secondaryActionText }}
          </button>
        </view>
      </view>
    </view>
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

.certification-progress-panel__states {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16rpx;
}

.certification-progress-panel__state {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 12rpx;
  border: 1rpx solid var(--ny-color-border);
  border-radius: var(--ny-radius-panel);
  background: var(--ny-color-card-bg);
  padding: 20rpx;
}

.certification-progress-panel__state--active {
  border-color: var(--ny-color-warning);
  background: var(--ny-color-warning-bg);
}

.certification-progress-panel__state-head {
  display: flex;
  min-width: 0;
  flex-direction: column;
  align-items: flex-start;
  gap: 10rpx;
}

.certification-progress-panel__state-title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-body-size);
  font-weight: 900;
  line-height: var(--ny-font-body-line);
  overflow-wrap: anywhere;
  word-break: break-word;
}

.certification-progress-panel__state-desc {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
  overflow-wrap: anywhere;
  word-break: break-word;
}

.certification-progress-panel__state-actions {
  display: flex;
  min-width: 0;
  flex-wrap: wrap;
  gap: 12rpx;
}

.certification-progress-panel__state-action {
  min-width: 0;
  min-height: 64rpx;
  flex: 1;
  border-color: var(--ny-color-border);
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-tag-size);
  line-height: var(--ny-font-tag-line);
  padding: 8rpx 16rpx;
  text-align: center;
  white-space: normal;
}

.certification-progress-panel__state-action--primary {
  border-color: var(--ny-color-primary);
  color: var(--ny-color-primary);
  font-weight: 800;
}

:global(.ny-large-text.disability-cert-page) .certification-progress-panel {
  border-radius: 40rpx;
  padding: 40rpx 32rpx;
}

:global(.ny-large-text.disability-cert-page) .certification-progress-panel__states {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

:global(.ny-large-text.disability-cert-page) .certification-progress-panel__state {
  align-self: stretch;
}

:global(.ny-large-text.disability-cert-page) .certification-progress-panel__state-action {
  min-height: 80rpx;
}
</style>
