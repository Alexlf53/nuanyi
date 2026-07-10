<script setup lang="ts">
import type { ProfileAction } from '@/types/models';

defineProps<{
  actions: ProfileAction[];
}>();

defineEmits<{
  actionTap: [item: ProfileAction];
}>();
</script>

<template>
  <view class="profile-action-grid">
    <button
      v-for="item in actions"
      :key="item.id"
      class="profile-action-grid__item"
      :aria-label="item.label"
      @tap="$emit('actionTap', item)"
    >
      <view class="profile-action-grid__icon" :class="`profile-action-grid__icon--${item.id}`" aria-hidden="true">
        <template v-if="item.id === 'online-resume'">
          <view class="profile-action-grid__icon-line profile-action-grid__icon-line--long" />
          <view class="profile-action-grid__icon-line" />
          <view class="profile-action-grid__icon-line profile-action-grid__icon-line--short" />
        </template>
        <template v-else-if="item.id === 'attachment-resume'">
          <view class="profile-action-grid__clip-ring" />
          <view class="profile-action-grid__clip-tail" />
        </template>
        <template v-else-if="item.id === 'expectations'">
          <view class="profile-action-grid__target-ring" />
          <view class="profile-action-grid__target-dot" />
        </template>
        <template v-else>
          <view class="profile-action-grid__pin-head" />
          <view class="profile-action-grid__pin-foot" />
        </template>
      </view>
      <text class="profile-action-grid__label">{{ item.label }}</text>
    </button>
  </view>
</template>

<style scoped lang="scss">
.profile-action-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  column-gap: 8rpx;
  row-gap: 0;
}

.profile-action-grid__item {
  display: flex;
  min-width: 0;
  min-height: 124rpx;
  align-items: center;
  flex-direction: column;
  justify-content: center;
  gap: 12rpx;
  border-radius: var(--ny-radius-control);
  background: transparent;
  color: var(--ny-color-title);
  font-size: 30rpx;
  font-weight: 800;
  padding: 0 4rpx;
}

.profile-action-grid__item::after {
  border: 0;
}

.profile-action-grid__icon {
  position: relative;
  display: flex;
  width: 48rpx;
  height: 48rpx;
  align-items: center;
  justify-content: center;
  color: var(--ny-color-primary);
}

.profile-action-grid__icon--online-resume,
.profile-action-grid__icon--attachment-resume {
  flex-direction: column;
  gap: 5rpx;
  border: 4rpx solid currentColor;
  border-radius: 8rpx;
}

.profile-action-grid__icon--online-resume::before,
.profile-action-grid__icon--attachment-resume::before {
  position: absolute;
  top: -4rpx;
  right: -4rpx;
  width: 16rpx;
  height: 16rpx;
  border-bottom: 4rpx solid currentColor;
  border-left: 4rpx solid currentColor;
  border-bottom-left-radius: 6rpx;
  background: var(--ny-color-card-bg);
  content: "";
}

.profile-action-grid__icon-line {
  width: 24rpx;
  height: 4rpx;
  border-radius: var(--ny-radius-pill);
  background: currentColor;
}

.profile-action-grid__icon-line--long {
  width: 28rpx;
}

.profile-action-grid__icon-line--short {
  width: 18rpx;
}

.profile-action-grid__clip-ring {
  width: 20rpx;
  height: 28rpx;
  border: 4rpx solid currentColor;
  border-bottom-color: transparent;
  border-radius: 16rpx 16rpx 8rpx 8rpx;
  transform: rotate(36deg);
}

.profile-action-grid__clip-tail {
  position: absolute;
  right: 12rpx;
  bottom: 9rpx;
  width: 14rpx;
  height: 4rpx;
  border-radius: var(--ny-radius-pill);
  background: currentColor;
  transform: rotate(36deg);
}

.profile-action-grid__icon--expectations {
  border: 4rpx solid currentColor;
  border-radius: var(--ny-radius-pill);
}

.profile-action-grid__target-ring {
  width: 24rpx;
  height: 24rpx;
  border: 4rpx solid currentColor;
  border-radius: var(--ny-radius-pill);
}

.profile-action-grid__target-dot {
  position: absolute;
  width: 8rpx;
  height: 8rpx;
  border-radius: var(--ny-radius-pill);
  background: currentColor;
}

.profile-action-grid__icon--address {
  align-items: flex-start;
  padding-top: 2rpx;
}

.profile-action-grid__pin-head {
  position: relative;
  width: 32rpx;
  height: 32rpx;
  border: 4rpx solid currentColor;
  border-radius: 50% 50% 50% 8rpx;
  transform: rotate(-45deg);
}

.profile-action-grid__pin-head::after {
  position: absolute;
  top: 8rpx;
  left: 8rpx;
  width: 8rpx;
  height: 8rpx;
  border-radius: var(--ny-radius-pill);
  background: currentColor;
  content: "";
}

.profile-action-grid__pin-foot {
  position: absolute;
  bottom: 2rpx;
  width: 28rpx;
  height: 4rpx;
  border-radius: var(--ny-radius-pill);
  background: currentColor;
  opacity: 0.22;
}

.profile-action-grid__label {
  color: var(--ny-color-title);
  font-size: var(--ny-font-secondary-size);
  font-weight: 800;
  line-height: var(--ny-font-secondary-line);
  text-align: center;
  overflow-wrap: anywhere;
  white-space: normal;
  word-break: break-word;
}

:global(.ny-large-text.profile-page) .profile-action-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16rpx;
}

:global(.ny-large-text.profile-page) .profile-action-grid__item {
  min-height: 156rpx;
  padding: 12rpx;
}
</style>
