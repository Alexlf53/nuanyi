<script setup lang="ts">
import { computed } from 'vue';
import type { DisabilityCertificationPendingViewModel } from '@/types/models';
import { getDisabilityCertificationMaterialPreviewMode } from '@/adapters/disability-certification-material-preview';

const props = defineProps<{
  materials: DisabilityCertificationPendingViewModel['requiredMaterials'];
  previewPaths: Record<string, string>;
  busyKey?: string;
  disabled?: boolean;
  readOnly?: boolean;
}>();

const emit = defineEmits<{
  upload: [materialType: 'certificate_front' | 'certificate_back' | 'supplementary', replaceFileId?: string];
  remove: [fileId: string];
  preview: [material: DisabilityCertificationPendingViewModel['requiredMaterials'][number]];
}>();

const materialCards = computed(() => [
  { materialType: 'certificate_front' as const, title: '残疾证人像面', items: props.materials.filter((item) => item.materialType === 'certificate_front') },
  { materialType: 'certificate_back' as const, title: '残疾证背面', items: props.materials.filter((item) => item.materialType === 'certificate_back') },
  { materialType: 'supplementary' as const, title: '补充资料', items: props.materials.filter((item) => item.materialType === 'supplementary') },
]);

function uploadedItems(card: (typeof materialCards.value)[number]) {
  return card.items.flatMap((item) => item.fileId ? [{ ...item, fileId: item.fileId }] : []);
}

function previewPath(fileId?: string) {
  return fileId ? props.previewPaths[fileId] : undefined;
}

function isImageMaterial(item: DisabilityCertificationPendingViewModel['requiredMaterials'][number]) {
  return getDisabilityCertificationMaterialPreviewMode(item.fileName ?? '', item.mimeType) === 'image';
}
</script>

<template>
  <view class="safe-material-preview">
    <view v-for="card in materialCards" :key="card.materialType" class="safe-material-preview__card ny-card">
      <view class="safe-material-preview__head">
        <view class="safe-material-preview__head-copy">
          <text class="safe-material-preview__title">{{ card.title }}</text>
          <text v-if="!readOnly" class="safe-material-preview__hint">{{ card.materialType === 'supplementary' ? '支持 JPG、JPEG、PNG、PDF，大小不超过10MB' : '支持 JPG、JPEG、PNG，大小不超过10MB' }}</text>
        </view>
        <button
          v-if="!readOnly && (card.materialType === 'supplementary' || !uploadedItems(card).length)"
          class="safe-material-preview__add"
          :disabled="disabled || uploadedItems(card).length >= (card.materialType === 'supplementary' ? 5 : 1) || Boolean(busyKey)"
          :aria-label="`上传${card.title}`"
          @tap="emit('upload', card.materialType)"
        >
          上传
        </button>
      </view>
      <view v-for="item in uploadedItems(card)" :key="item.fileId" class="safe-material-preview__item">
        <view v-if="isImageMaterial(item)" class="safe-material-preview__preview" @tap="emit('preview', item)">
          <image v-if="previewPath(item.fileId)" class="safe-material-preview__image" :src="previewPath(item.fileId)" mode="aspectFill" />
          <text v-else class="safe-material-preview__placeholder">图片材料</text>
        </view>
        <view class="safe-material-preview__actions">
          <button v-if="readOnly" class="safe-material-preview__action" @tap="emit('preview', item)">查看</button>
          <template v-else>
            <button class="safe-material-preview__action is-danger" :disabled="disabled || Boolean(busyKey)" @tap="emit('remove', item.fileId)">删除</button>
          </template>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.safe-material-preview { display: flex; flex-direction: column; gap: 16rpx; }
.safe-material-preview__card { display: flex; min-width: 0; flex-direction: column; gap: 16rpx; padding: 24rpx; }
.safe-material-preview__head, .safe-material-preview__actions { display: flex; align-items: center; }
.safe-material-preview__head { justify-content: space-between; gap: 16rpx; }
.safe-material-preview__head-copy { display: flex; min-width: 0; flex-direction: column; gap: 4rpx; }
.safe-material-preview__title { color: var(--ny-color-title); font-size: var(--ny-font-assist-size); font-weight: 800; }
.safe-material-preview__hint { color: var(--ny-color-text-muted); font-size: var(--ny-font-tag-size); line-height: 36rpx; }
.safe-material-preview__add, .safe-material-preview__action { min-width: 88rpx; margin: 0; padding: 0 20rpx; border-radius: var(--ny-radius-control); color: var(--ny-color-primary); background: transparent; font-size: var(--ny-font-assist-size); line-height: 64rpx; white-space: nowrap; }
.safe-material-preview__add::after, .safe-material-preview__action::after { border: 0; }
.safe-material-preview__item { display: flex; align-items: center; justify-content: space-between; gap: 16rpx; padding: 16rpx; border-radius: var(--ny-radius-control); background: var(--ny-color-filter-bg); }
.safe-material-preview__preview { display: flex; width: 180rpx; height: 132rpx; align-items: center; justify-content: center; overflow: hidden; border-radius: 12rpx; background: var(--ny-color-filter-bg); }
.safe-material-preview__image { display: block; width: 100%; height: 100%; }
.safe-material-preview__placeholder { color: var(--ny-color-text-muted); font-size: var(--ny-font-tag-size); }
.safe-material-preview__actions { flex-shrink: 0; gap: 8rpx; }
.safe-material-preview__action.is-danger { color: #d9363e; }
</style>
