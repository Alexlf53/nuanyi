<script setup lang="ts">
import type { RuntimeStateCopy } from '@/types/models';

defineProps<{
  copy: RuntimeStateCopy;
  compact?: boolean;
  illustratedEmpty?: boolean;
}>();

const emit = defineEmits<{
  action: [];
}>();
</script>

<template>
  <view
    class="runtime-state ny-card"
    :class="[`runtime-state--${copy.state}`, { 'runtime-state--compact': compact, 'runtime-state--illustrated-empty': illustratedEmpty && copy.state === 'empty' }]"
    role="status"
    :aria-label="illustratedEmpty && copy.state === 'empty' ? copy.description : `${copy.title}，${copy.description}`"
  >
    <view v-if="illustratedEmpty && copy.state === 'empty'" class="runtime-state__empty-illustration" aria-hidden="true">
      <view class="runtime-state__empty-lid" />
      <view class="runtime-state__empty-box">
        <view class="runtime-state__empty-slot" />
      </view>
    </view>
    <view v-else class="runtime-state__mark" aria-hidden="true">
      <text v-if="copy.state === 'loading'">...</text>
      <text v-else-if="copy.state === 'empty'">0</text>
      <text v-else>!</text>
    </view>
    <view class="runtime-state__body">
      <text v-if="!illustratedEmpty || copy.state !== 'empty'" class="runtime-state__title">{{ copy.title }}</text>
      <text class="runtime-state__description">{{ copy.description }}</text>
    </view>
    <button
      v-if="copy.actionText"
      class="runtime-state__action ny-plain-button"
      :aria-label="`${copy.title}，${copy.actionText}`"
      @tap="emit('action')"
    >
      {{ copy.actionText }}
    </button>
  </view>
</template>

<style scoped lang="scss">
.runtime-state {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--ny-space-2);
  padding: var(--ny-space-4);
}

.runtime-state--compact {
  padding: 28rpx;
}

.runtime-state--illustrated-empty {
  align-items: center;
  min-height: 392rpx;
  justify-content: center;
  gap: 20rpx;
  border: 0;
  background: transparent;
  padding: 64rpx 32rpx;
  text-align: center;
}

.runtime-state__empty-illustration {
  position: relative;
  width: 132rpx;
  height: 116rpx;
}

.runtime-state__empty-lid {
  position: absolute;
  top: 8rpx;
  left: 20rpx;
  width: 92rpx;
  height: 34rpx;
  border: 2rpx solid var(--ny-color-border-strong);
  border-bottom: 0;
  border-radius: 12rpx 12rpx 0 0;
  background: var(--ny-color-card-bg);
}

.runtime-state__empty-lid::before,
.runtime-state__empty-lid::after {
  position: absolute;
  top: 26rpx;
  width: 30rpx;
  height: 2rpx;
  background: var(--ny-color-border-strong);
  content: '';
}

.runtime-state__empty-lid::before {
  left: -2rpx;
  transform: rotate(35deg);
  transform-origin: left center;
}

.runtime-state__empty-lid::after {
  right: -2rpx;
  transform: rotate(-35deg);
  transform-origin: right center;
}

.runtime-state__empty-box {
  position: absolute;
  right: 6rpx;
  bottom: 4rpx;
  left: 6rpx;
  height: 70rpx;
  border: 2rpx solid var(--ny-color-border-strong);
  border-radius: 10rpx;
  background: var(--ny-color-card-bg);
}

.runtime-state__empty-slot {
  position: absolute;
  top: 22rpx;
  left: 50%;
  width: 36rpx;
  height: 8rpx;
  transform: translateX(-50%);
  border-radius: var(--ny-radius-pill);
  background: var(--ny-color-border);
}

.runtime-state__mark {
  display: flex;
  width: 64rpx;
  height: 64rpx;
  align-items: center;
  justify-content: center;
  border-radius: var(--ny-radius-pill);
  background: var(--ny-color-primary-light);
  color: var(--ny-color-primary);
  font-size: 28rpx;
  font-weight: 900;
  line-height: 40rpx;
}

.runtime-state--error .runtime-state__mark {
  background: var(--ny-color-error-bg);
  color: var(--ny-color-error);
}

.runtime-state__body {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.runtime-state--illustrated-empty .runtime-state__body {
  align-items: center;
  gap: 12rpx;
}

.runtime-state__title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-body-size);
  font-weight: 900;
  line-height: var(--ny-font-body-line);
}

.runtime-state__description {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.runtime-state__action {
  min-width: 176rpx;
  padding: 0 24rpx;
}

.runtime-state__action {
  max-width: 100%;
}

.runtime-state--illustrated-empty .runtime-state__action {
  min-width: 216rpx;
  min-height: 80rpx;
  border: 1rpx solid var(--ny-color-primary);
  border-radius: var(--ny-radius-control);
  color: var(--ny-color-primary);
}

:global(.ny-large-text) .runtime-state--illustrated-empty {
  min-height: 468rpx;
  gap: 28rpx;
  padding: 80rpx 40rpx;
}

:global(.ny-large-text) .runtime-state--illustrated-empty .runtime-state__empty-illustration {
  transform: scale(1.15);
}

</style>
