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
let originalDownload: MiniappFileDownload | undefined;
let previewClosed = false;

onLoad((query) => {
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
</script>

<template>
  <view class="material-preview-page">
    <view class="material-preview-page__topbar">
      <button class="material-preview-page__close" aria-label="关闭图片预览" @tap="closePreview">关闭</button>
    </view>
    <view class="material-preview-page__canvas">
      <image v-if="imagePath" class="material-preview-page__image" :src="imagePath" mode="aspectFit" />
    </view>
    <view v-if="downloading" class="material-preview-page__progress" role="status" aria-live="polite">
      <text>正在加载原图 {{ downloadProgress }}%</text>
      <view class="material-preview-page__progress-track">
        <view class="material-preview-page__progress-value" :style="{ width: `${downloadProgress}%` }" />
      </view>
    </view>
    <text v-else-if="downloadError" class="material-preview-page__error">{{ downloadError }}</text>
  </view>
</template>

<style scoped lang="scss">
.material-preview-page { display: flex; min-height: 100vh; flex-direction: column; background: #000; }
.material-preview-page__topbar { display: flex; height: calc(88rpx + env(safe-area-inset-top)); align-items: flex-end; justify-content: flex-end; padding: 0 28rpx 12rpx; }
.material-preview-page__close { min-width: 92rpx; margin: 0; padding: 0 12rpx; color: #fff; background: transparent; font-size: var(--ny-font-assist-size); line-height: 56rpx; }
.material-preview-page__close::after { border: 0; }
.material-preview-page__canvas { display: flex; min-height: 0; flex: 1; align-items: center; justify-content: center; }
.material-preview-page__image { width: 100%; height: 100%; }
.material-preview-page__progress { display: flex; flex-direction: column; gap: 16rpx; padding: 24rpx 40rpx calc(36rpx + env(safe-area-inset-bottom)); color: #fff; font-size: var(--ny-font-assist-size); }
.material-preview-page__progress-track { height: 8rpx; overflow: hidden; border-radius: 4rpx; background: rgba(255, 255, 255, 0.28); }
.material-preview-page__progress-value { height: 100%; border-radius: inherit; background: #10a7a3; transition: width 120ms linear; }
.material-preview-page__error { padding: 24rpx 40rpx calc(36rpx + env(safe-area-inset-bottom)); color: #fff; font-size: var(--ny-font-assist-size); text-align: center; }
</style>
