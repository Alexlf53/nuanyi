<script setup lang="ts">
import { computed } from 'vue';
import type { DisabilityCertificationPendingViewModel } from '@/types/models';

const props = defineProps<{
  materials: DisabilityCertificationPendingViewModel['requiredMaterials'];
  busyKey?: string;
  error?: string;
  disabled?: boolean;
}>();

const emit = defineEmits<{
  upload: [materialType: 'certificate_front' | 'certificate_back' | 'supplementary', replaceMaterialId?: string];
  remove: [materialId: string];
}>();

const materialCards = computed(() => [
  { materialType: 'certificate_front' as const, title: '残疾证人像面', items: props.materials.filter((item) => item.materialType === 'certificate_front') },
  { materialType: 'certificate_back' as const, title: '残疾证背面', items: props.materials.filter((item) => item.materialType === 'certificate_back') },
  { materialType: 'supplementary' as const, title: '补充资料', items: props.materials.filter((item) => item.materialType === 'supplementary') },
]);

function isBusy(materialType: string, materialId?: string) {
  return Boolean(props.busyKey) || props.busyKey === `${materialType}:${materialId ?? 'new'}`;
}
</script>

<template>
  <view class="safe-material-preview">
    <view v-for="card in materialCards" :key="card.materialType" class="safe-material-preview__card ny-card">
      <view class="safe-material-preview__head">
        <text class="safe-material-preview__title">{{ card.title }}</text>
        <button
          class="safe-material-preview__add"
          :disabled="disabled || card.items.length >= (card.materialType === 'supplementary' ? 5 : 1) || Boolean(busyKey)"
          :aria-label="`上传${card.title}`"
          @tap="emit('upload', card.materialType)"
        >
          {{ card.items.length ? (card.materialType === 'supplementary' ? '新增' : '替换') : '上传' }}
        </button>
      </view>
      <view v-if="!card.items.length" class="safe-material-preview__placeholder" aria-hidden="true">+</view>
      <view v-for="item in card.items" :key="item.materialId || item.id" class="safe-material-preview__item">
        <view class="safe-material-preview__file">
          <text class="safe-material-preview__file-name">{{ item.fileName || item.description }}</text>
          <text class="safe-material-preview__state">{{ isBusy(card.materialType, item.materialId) ? '处理中...' : item.stateText }}</text>
        </view>
        <view class="safe-material-preview__actions">
          <button class="safe-material-preview__action" :disabled="disabled || isBusy(card.materialType, item.materialId)" @tap="emit('upload', card.materialType, item.materialId)">替换</button>
          <button v-if="item.materialId" class="safe-material-preview__action is-danger" :disabled="disabled || isBusy(card.materialType, item.materialId)" @tap="emit('remove', item.materialId)">删除</button>
        </view>
      </view>
      <text v-if="card.materialType === 'supplementary'" class="safe-material-preview__hint">支持图片或 PDF，最多 5 份</text>
    </view>
    <text v-if="error" class="safe-material-preview__error" role="alert">{{ error }}</text>
  </view>
</template>

<style scoped lang="scss">
.safe-material-preview { display: flex; flex-direction: column; gap: 16rpx; }
.safe-material-preview__card { display: flex; min-width: 0; flex-direction: column; gap: 16rpx; padding: 24rpx; }
.safe-material-preview__head, .safe-material-preview__file, .safe-material-preview__actions { display: flex; align-items: center; }
.safe-material-preview__head { justify-content: space-between; gap: 16rpx; }
.safe-material-preview__title { color: var(--ny-color-title); font-size: var(--ny-font-assist-size); font-weight: 800; }
.safe-material-preview__add, .safe-material-preview__action { margin: 0; padding: 0 20rpx; border-radius: var(--ny-radius-control); color: var(--ny-color-primary); background: transparent; font-size: var(--ny-font-assist-size); line-height: 64rpx; }
.safe-material-preview__add::after, .safe-material-preview__action::after { border: 0; }
.safe-material-preview__placeholder { display: flex; width: 100%; height: 260rpx; align-items: center; justify-content: center; border: 2rpx dashed var(--ny-color-border); border-radius: var(--ny-radius-control); color: var(--ny-color-text-muted); font-size: 64rpx; font-weight: 300; }
.safe-material-preview__item { display: flex; align-items: center; justify-content: space-between; gap: 16rpx; padding: 16rpx; border-radius: var(--ny-radius-control); background: var(--ny-color-filter-bg); }
.safe-material-preview__file { min-width: 0; flex: 1; flex-direction: column; align-items: flex-start; gap: 6rpx; }
.safe-material-preview__file-name { max-width: 100%; overflow: hidden; color: var(--ny-color-text-primary); text-overflow: ellipsis; white-space: nowrap; }
.safe-material-preview__state, .safe-material-preview__hint { color: var(--ny-color-text-secondary); font-size: var(--ny-font-assist-size); }
.safe-material-preview__actions { flex-shrink: 0; gap: 8rpx; }
.safe-material-preview__action.is-danger { color: var(--ny-color-danger); }
.safe-material-preview__error { color: var(--ny-color-danger); font-size: var(--ny-font-assist-size); }
:global(.ny-large-text.disability-cert-page) .safe-material-preview__placeholder { height: 320rpx; }
</style>
