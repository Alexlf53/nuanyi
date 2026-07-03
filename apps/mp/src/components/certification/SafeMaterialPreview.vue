<script setup lang="ts">
import type { DisabilityCertificationPendingViewModel } from '@/types/models';

defineProps<{
  title: string;
  description: string;
  hint: string;
  materials: DisabilityCertificationPendingViewModel['requiredMaterials'];
}>();

const emit = defineEmits<{
  (event: 'material-action', message: string): void;
}>();

function handleMaterialAction(item: DisabilityCertificationPendingViewModel['requiredMaterials'][number]) {
  emit('material-action', item.actionUnavailableText);
}
</script>

<template>
  <view class="safe-material-preview ny-card">
    <text class="ny-section-title">{{ title }}</text>
    <text class="safe-material-preview__hint">{{ description }}</text>
    <view class="safe-material-preview__list">
      <view v-for="item in materials" :key="item.id" class="safe-material-preview__item">
        <view class="safe-material-preview__copy">
          <text class="safe-material-preview__title">{{ item.label }}</text>
          <text class="safe-material-preview__desc">{{ item.description }}</text>
        </view>
        <view class="safe-material-preview__side">
          <text class="safe-material-preview__state">{{ item.stateText }}</text>
          <button
            class="ny-plain-button safe-material-preview__action"
            :aria-disabled="item.actionDisabled ? 'true' : 'false'"
            :class="{ 'safe-material-preview__action--disabled': item.actionDisabled }"
            @tap="handleMaterialAction(item)"
          >
            {{ item.actionText }}
          </button>
        </view>
      </view>
    </view>
    <text class="safe-material-preview__hint">{{ hint }}</text>
  </view>
</template>

<style scoped lang="scss">
.safe-material-preview {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 20rpx;
  padding: 32rpx;
}

.safe-material-preview__hint,
.safe-material-preview__desc {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.safe-material-preview__list {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.safe-material-preview__item {
  display: flex;
  min-width: 0;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24rpx;
  border-bottom: 1rpx solid var(--ny-color-border);
  padding: 22rpx 0;
}

.safe-material-preview__item:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}

.safe-material-preview__copy {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 8rpx;
}

.safe-material-preview__title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-body-size);
  font-weight: 800;
  line-height: var(--ny-font-body-line);
}

.safe-material-preview__state {
  border-radius: var(--ny-radius-pill);
  background: var(--ny-color-warning-bg);
  color: var(--ny-color-warning);
  font-size: var(--ny-font-tag-size);
  font-weight: 800;
  line-height: var(--ny-font-tag-line);
  padding: 4rpx 16rpx;
}

.safe-material-preview__side {
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  align-items: flex-end;
  gap: 12rpx;
}

.safe-material-preview__action {
  min-width: 144rpx;
  height: 64rpx;
  border-color: var(--ny-color-border);
  color: var(--ny-color-primary);
  font-size: var(--ny-font-tag-size);
  font-weight: 800;
  line-height: 64rpx;
  text-align: center;
}

.safe-material-preview__action--disabled {
  color: var(--ny-color-text-disabled);
}

:global(.ny-large-text.disability-cert-page) .safe-material-preview {
  border-radius: 40rpx;
  padding: 40rpx 32rpx;
}

:global(.ny-large-text.disability-cert-page) .safe-material-preview__item {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

:global(.ny-large-text.disability-cert-page) .safe-material-preview__side {
  align-items: flex-start;
}
</style>
