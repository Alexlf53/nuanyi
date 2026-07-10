<script setup lang="ts">
import CertificationMaterialStatePanel from '@/components/certification/CertificationMaterialStatePanel.vue';
import type { DisabilityCertificationPendingViewModel } from '@/types/models';

defineProps<{
  title: string;
  description: string;
  hint: string;
  materials: DisabilityCertificationPendingViewModel['requiredMaterials'];
  showActions?: boolean;
}>();

const emit = defineEmits<{
  (event: 'material-action', material: DisabilityCertificationPendingViewModel['requiredMaterials'][number]): void;
}>();

function handleStatePanelAction(material: DisabilityCertificationPendingViewModel['requiredMaterials'][number]) {
  emit('material-action', material);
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
        <CertificationMaterialStatePanel v-if="showActions" :material="item" @action="handleStatePanelAction" />
        <text v-else class="safe-material-preview__state">{{ item.stateText }}</text>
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
  overflow-wrap: anywhere;
  word-break: break-word;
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
  flex-wrap: wrap;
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
  overflow-wrap: anywhere;
  word-break: break-word;
}

.safe-material-preview__state {
  flex-shrink: 0;
  border-radius: var(--ny-radius-pill);
  background: var(--ny-color-filter-bg);
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-tag-size);
  font-weight: 800;
  line-height: var(--ny-font-tag-line);
  padding: 4rpx 16rpx;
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
</style>
