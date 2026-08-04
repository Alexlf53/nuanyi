<script setup lang="ts">
import { ref } from 'vue';
import { onLoad, onUnload } from '@dcloudio/uni-app';
import {
  downloadMiniappDisabilityMaterialOriginal,
  type MiniappFileDownload,
} from '@/adapters/miniapp-disability-material-cache';
import { getDisabilityCertificationMaterialReadRequest } from '@/adapters/disability-certification-adapter';

const imagePath = ref('');
const downloadProgress = ref(0);
const downloading = ref(true);
const downloadError = ref('');
const originalImageReady = ref(false);
const closeButtonTop = ref('');
const dragOffset = ref(0);
const dragging = ref(false);
let originalDownload: MiniappFileDownload | undefined;
let previewClosed = false;
let touchStartY = 0;

onLoad((query) => {
  closeButtonTop.value = `${uni.getMenuButtonBoundingClientRect().top}px`;
  const fileId = typeof query?.fileId === 'string' ? query.fileId : '';
  const thumbnailPath = typeof query?.thumbnailPath === 'string' ? query.thumbnailPath : '';
  imagePath.value = thumbnailPath;
  if (!fileId) {
    downloading.value = false;
    downloadError.value = '图片信息不可用';
    return;
  }
  void loadOriginalImage(fileId);
});

onUnload(() => {
  previewClosed = true;
  originalDownload?.abort();
});

async function loadOriginalImage(fileId: string) {
  try {
    originalDownload = downloadMiniappDisabilityMaterialOriginal(
      fileId,
      getDisabilityCertificationMaterialReadRequest(fileId),
      (progress) => {
        downloadProgress.value = progress;
      },
    );
    imagePath.value = await originalDownload.promise;
    originalImageReady.value = true;
  } catch {
    if (!previewClosed) {
      downloadError.value = '原图加载失败';
    }
  } finally {
    if (!previewClosed) {
      downloading.value = false;
    }
  }
}

function closePreview() {
  previewClosed = true;
  originalDownload?.abort();
  uni.navigateBack();
}

function handleImageError() {
  if (originalImageReady.value) {
    imagePath.value = '';
    downloadError.value = '高清图片加载失败';
  }
}

function handlePreviewTouchStart(event: TouchEvent) {
  touchStartY = event.touches[0].clientY;
  dragging.value = true;
}

function handlePreviewTouchMove(event: TouchEvent) {
  dragOffset.value = Math.max(0, event.touches[0].clientY - touchStartY);
}

function handlePreviewTouchEnd() {
  dragging.value = false;
  if (dragOffset.value >= 120) {
    closePreview();
    return;
  }
  dragOffset.value = 0;
}
</script>

<template>
  <view class="material-preview-page">
    <button class="material-preview-page__close" :style="{ top: closeButtonTop }" aria-label="关闭图片预览" @tap="closePreview">&#215;</button>
    <view
      class="material-preview-page__content"
      :class="{ 'material-preview-page__content--dragging': dragging }"
      :style="{ transform: `translateY(${dragOffset}px)`, opacity: 1 - Math.min(dragOffset / 360, 0.5) }"
      @touchstart="handlePreviewTouchStart"
      @touchmove="handlePreviewTouchMove"
      @touchend="handlePreviewTouchEnd"
      @touchcancel="handlePreviewTouchEnd"
    >
      <view class="material-preview-page__canvas">
        <image v-if="imagePath" class="material-preview-page__image" :src="imagePath" mode="aspectFit" @error="handleImageError" />
      </view>
      <view v-if="downloading" class="material-preview-page__download-panel" role="status" aria-live="polite">
        <view class="material-preview-page__download-heading">
          <view class="material-preview-page__spinner" />
          <text>正在加载高清图片</text>
        </view>
        <text class="material-preview-page__download-copy">关闭预览将取消下载</text>
        <text class="material-preview-page__percent">{{ downloadProgress }}%</text>
        <view class="material-preview-page__progress-track">
          <view class="material-preview-page__progress-value" :style="{ width: `${downloadProgress}%` }" />
        </view>
      </view>
      <text v-else-if="downloadError" class="material-preview-page__error">{{ downloadError }}</text>
    </view>
  </view>
</template>

<style scoped lang="scss">
.material-preview-page { position: relative; height: 100vh; overflow: hidden; background: #000; }
.material-preview-page__close { position: absolute; z-index: 1; left: 28rpx; display: flex; width: 64rpx; height: 64rpx; min-width: 64rpx; align-items: center; justify-content: center; margin: 0; padding: 0; border-radius: 50%; color: #fff; background: rgba(255, 255, 255, 0.2); font-size: 44rpx; line-height: 64rpx; }
.material-preview-page__close::after { border: 0; }
.material-preview-page__content { display: flex; height: 100%; flex-direction: column; transition: transform 180ms ease-out, opacity 180ms ease-out; }
.material-preview-page__content--dragging { transition: none; }
.material-preview-page__canvas { display: flex; min-height: 0; flex: 1; align-items: center; justify-content: center; }
.material-preview-page__image { width: 100%; height: 100%; }
.material-preview-page__download-panel { display: flex; flex-direction: column; gap: 16rpx; margin: 0 24rpx calc(24rpx + env(safe-area-inset-bottom)); padding: 24rpx; border-radius: var(--ny-radius-card); color: #fff; background: rgba(35, 35, 35, 0.94); font-size: var(--ny-font-assist-size); }
.material-preview-page__download-heading { display: flex; align-items: center; gap: 12rpx; font-size: var(--ny-font-body-size); font-weight: 700; }
.material-preview-page__spinner { width: 28rpx; height: 28rpx; border: 4rpx solid rgba(255, 255, 255, 0.32); border-top-color: #10a7a3; border-radius: 50%; animation: material-preview-spin 760ms linear infinite; }
.material-preview-page__download-copy { color: rgba(255, 255, 255, 0.7); font-size: var(--ny-font-tag-size); }
.material-preview-page__percent { align-self: flex-end; margin-top: -52rpx; font-size: var(--ny-font-tag-size); }
.material-preview-page__progress-track { height: 8rpx; overflow: hidden; border-radius: 4rpx; background: rgba(255, 255, 255, 0.28); }
.material-preview-page__progress-value { height: 100%; border-radius: inherit; background: #10a7a3; transition: width 120ms linear; }
.material-preview-page__error { margin: 0 24rpx calc(24rpx + env(safe-area-inset-bottom)); padding: 24rpx; border-radius: var(--ny-radius-card); color: #fff; background: rgba(184, 50, 50, 0.88); font-size: var(--ny-font-assist-size); text-align: center; }
@keyframes material-preview-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .material-preview-page__content { transition: none; } .material-preview-page__spinner { animation: none; } }
</style>
