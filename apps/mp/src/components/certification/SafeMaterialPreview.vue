<script setup lang="ts">
import { computed } from 'vue';
import type { DisabilityCertificationPendingViewModel } from '@/types/models';

const props = defineProps<{
  materials: DisabilityCertificationPendingViewModel['requiredMaterials'];
  busyKey?: string;
  error?: string;
  disabled?: boolean;
  readOnly?: boolean;
}>();

const emit = defineEmits<{
  upload: [materialType: 'certificate_front' | 'certificate_back' | 'supplementary', replaceMaterialId?: string];
  remove: [materialId: string];
  preview: [material: DisabilityCertificationPendingViewModel['requiredMaterials'][number]];
}>();

const materialCards = computed(() => [
  { materialType: 'certificate_front' as const, title: '残疾证人像面', items: props.materials.filter((item) => item.materialType === 'certificate_front') },
  { materialType: 'certificate_back' as const, title: '残疾证背面', items: props.materials.filter((item) => item.materialType === 'certificate_back') },
  { materialType: 'supplementary' as const, title: '补充资料', items: props.materials.filter((item) => item.materialType === 'supplementary') },
]);

function isBusy(materialType: string, materialId?: string) {
  return Boolean(props.busyKey) || props.busyKey === `${materialType}:${materialId ?? 'new'}`;
}

function uploadedItems(card: (typeof materialCards.value)[number]) {
  return card.items.filter((item) => item.materialId);
}
</script>

<template>
  <view class="safe-material-preview">
    <view v-for="card in materialCards" :key="card.materialType" class="safe-material-preview__card ny-card">
      <view class="safe-material-preview__head">
        <text class="safe-material-preview__title">{{ card.title }}</text>
        <button
          v-if="!readOnly && (card.materialType === 'supplementary' || !uploadedItems(card).length)"
          class="safe-material-preview__add"
          :disabled="disabled || uploadedItems(card).length >= (card.materialType === 'supplementary' ? 5 : 1) || Boolean(busyKey)"
          :aria-label="`上传${card.title}`"
          @tap="emit('upload', card.materialType)"
        >
          {{ card.materialType === 'supplementary' ? '新增' : '上传' }}
        </button>
      </view>
      <view v-for="item in uploadedItems(card)" :key="item.materialId" class="safe-material-preview__item">
        <view class="safe-material-preview__file">
          <text class="safe-material-preview__file-name">{{ item.fileName || item.description }}</text>
          <text class="safe-material-preview__state">{{ isBusy(card.materialType, item.materialId) ? '处理中...' : item.stateText }}</text>
        </view>
        <view class="safe-material-preview__actions">
          <button v-if="readOnly" class="safe-material-preview__action" @tap="emit('preview', item)">查看</button>
          <template v-else>
            <button class="safe-material-preview__action" :disabled="disabled || isBusy(card.materialType, item.materialId)" @tap="emit('upload', card.materialType, item.materialId)">替换</button>
            <button v-if="item.materialId" class="safe-material-preview__action is-danger" :disabled="disabled || isBusy(card.materialType, item.materialId)" @tap="emit('remove', item.materialId)">删除</button>
          </template>
        </view>
      </view>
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
.safe-material-preview__item { display: flex; align-items: center; justify-content: space-between; gap: 16rpx; padding: 16rpx; border-radius: var(--ny-radius-control); background: var(--ny-color-filter-bg); }
.safe-material-preview__file { min-width: 0; flex: 1; flex-direction: column; align-items: flex-start; gap: 6rpx; }
.safe-material-preview__file-name { max-width: 100%; overflow: hidden; color: var(--ny-color-text-primary); text-overflow: ellipsis; white-space: nowrap; }
.safe-material-preview__state { color: var(--ny-color-text-secondary); font-size: var(--ny-font-assist-size); }
.safe-material-preview__actions { flex-shrink: 0; gap: 8rpx; }
.safe-material-preview__action.is-danger { color: var(--ny-color-danger); }
.safe-material-preview__error { color: var(--ny-color-danger); font-size: var(--ny-font-assist-size); }
</style>
