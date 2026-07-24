<script setup lang="ts">
import { computed } from 'vue';
import type { DisabilityCertificationPendingViewModel } from '@/types/models';

const props = defineProps<{
  materials: DisabilityCertificationPendingViewModel['requiredMaterials'];
}>();

const materialCards = computed(() => {
  const certificateMaterials = props.materials.filter((item) => item.id.startsWith('certificate-material'));
  const fallback = { stateText: '待上传', description: '认证材料状态待同步。' };
  return [
    { title: '残疾证人像面', material: certificateMaterials[0] ?? fallback },
    { title: '残疾证背面', material: certificateMaterials[1] ?? fallback },
    { title: '补充资料', material: certificateMaterials[2] ?? fallback },
  ];
});
</script>

<template>
  <view class="safe-material-preview">
    <view v-for="item in materialCards" :key="item.title" class="safe-material-preview__card ny-card">
      <text class="safe-material-preview__title">{{ item.title }}</text>
      <view class="safe-material-preview__placeholder" aria-hidden="true">+</view>
      <text class="safe-material-preview__desc">{{ item.material.description }}</text>
    </view>
  </view>
</template>

<style scoped lang="scss">
.safe-material-preview {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.safe-material-preview__card {
  display: flex;
  min-width: 0;
  flex-direction: column;
  align-items: stretch;
  gap: 12rpx;
  padding: 24rpx;
}

.safe-material-preview__placeholder {
  display: flex;
  width: 100%;
  height: 260rpx;
  align-items: center;
  justify-content: center;
  border: 2rpx dashed var(--ny-color-border);
  border-radius: var(--ny-radius-control);
  color: var(--ny-color-text-muted);
  font-size: 64rpx;
  font-weight: 300;
}

.safe-material-preview__title {
  align-self: flex-start;
  color: var(--ny-color-title);
  font-size: var(--ny-font-assist-size);
  font-weight: 800;
  line-height: var(--ny-font-assist-line);
  text-align: left;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.safe-material-preview__desc {
  display: none;
}

:global(.ny-large-text.disability-cert-page) .safe-material-preview {
  gap: 20rpx;
}

:global(.ny-large-text.disability-cert-page) .safe-material-preview__card {
  padding: 28rpx;
}

:global(.ny-large-text.disability-cert-page) .safe-material-preview__placeholder {
  height: 320rpx;
}
</style>
