<script setup lang="ts">
defineProps<{
  open: boolean;
}>();

const emit = defineEmits<{
  close: [];
}>();
</script>

<template>
  <view v-if="open" class="contact-qr" role="dialog" aria-label="微信客服二维码">
    <view class="contact-qr__mask" aria-hidden="true" @tap="emit('close')" />
    <view class="contact-qr__dialog">
      <view class="contact-qr__head">
        <text class="contact-qr__title">微信客服</text>
        <button class="contact-qr__close" aria-label="关闭二维码弹窗" @tap="emit('close')">×</button>
      </view>
      <view class="contact-qr__image" aria-label="微信二维码占位图">
        <view v-for="index in 49" :key="index" class="contact-qr__cell" :class="{ 'is-dark': [1, 2, 3, 7, 8, 10, 14, 15, 17, 19, 21, 22, 25, 27, 29, 31, 34, 35, 37, 39, 41, 42, 43, 47, 48, 49].includes(index) }" />
      </view>
      <text class="contact-qr__hint">扫码添加暖益客服。</text>
    </view>
  </view>
</template>

<style scoped lang="scss">
.contact-qr {
  position: fixed;
  z-index: 50;
  inset: 0;
}

.contact-qr__mask {
  position: absolute;
  inset: 0;
  background: rgba(17, 17, 17, 0.36);
}

.contact-qr__dialog {
  position: absolute;
  top: 50%;
  left: 50%;
  display: flex;
  width: 560rpx;
  max-width: calc(100vw - 64rpx);
  flex-direction: column;
  align-items: center;
  border: 1rpx solid var(--ny-color-border);
  border-radius: var(--ny-radius-panel);
  background: var(--ny-color-card-bg);
  padding: 28rpx;
  transform: translate(-50%, -50%);
}

.contact-qr__head {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
}

.contact-qr__title {
  color: var(--ny-color-title);
  font-size: 34rpx;
  font-weight: 900;
  line-height: 48rpx;
}

.contact-qr__close {
  display: flex;
  width: 72rpx;
  height: 72rpx;
  align-items: center;
  justify-content: center;
  color: var(--ny-color-text-muted);
  font-size: 42rpx;
  line-height: 1;
}

.contact-qr__image {
  display: grid;
  width: 320rpx;
  height: 320rpx;
  grid-template-columns: repeat(7, 1fr);
  grid-template-rows: repeat(7, 1fr);
  gap: 8rpx;
  margin: 24rpx 0 20rpx;
  border: 16rpx solid #ffffff;
  background: #ffffff;
}

.contact-qr__cell {
  border-radius: 4rpx;
  background: #eef2f3;
}

.contact-qr__cell.is-dark {
  background: var(--ny-color-title);
}

.contact-qr__hint {
  color: var(--ny-color-text-secondary);
  font-size: 26rpx;
  line-height: 40rpx;
  text-align: center;
}

:global(.ny-large-text) .contact-qr__title {
  font-size: var(--ny-font-secondary-size);
  line-height: var(--ny-font-secondary-line);
}

:global(.ny-large-text) .contact-qr__hint {
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}
</style>
