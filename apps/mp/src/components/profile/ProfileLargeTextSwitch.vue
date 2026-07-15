<script setup lang="ts">
defineProps<{
  active: boolean;
}>();

defineEmits<{
  toggle: [];
}>();
</script>

<template>
  <view
    class="profile-large-text-switch"
    :class="{ 'is-active': active }"
    role="switch"
    :aria-checked="active ? 'true' : 'false'"
    aria-label="大字模式"
    @tap.stop="$emit('toggle')"
  >
    <view class="profile-large-text-switch__knob" />
  </view>
</template>

<style scoped lang="scss">
.profile-large-text-switch {
  position: relative;
  display: flex;
  flex-shrink: 0;
  width: 92rpx;
  height: 52rpx;
  align-items: center;
  border-radius: var(--ny-radius-pill);
  padding: 4rpx;
  background: var(--ny-color-border);
  box-shadow: inset 0 0 0 1rpx rgba(17, 17, 17, 0.04);
  transition: background 0.2s ease;
}

.profile-large-text-switch.is-active {
  background: var(--ny-color-primary);
}

.profile-large-text-switch__knob {
  width: 44rpx;
  height: 44rpx;
  border-radius: var(--ny-radius-pill);
  background: var(--ny-color-card-bg);
  box-shadow: 0 4rpx 10rpx rgba(17, 17, 17, 0.14);
  transition: transform 0.2s ease;
}

.profile-large-text-switch.is-active .profile-large-text-switch__knob {
  transform: translateX(40rpx);
}

:global(.ny-large-text.profile-page) .profile-large-text-switch {
  width: 148rpx;
  height: 80rpx;
  padding: 6rpx;
}

:global(.ny-large-text.profile-page) .profile-large-text-switch__knob {
  width: 68rpx;
  height: 68rpx;
  box-shadow: 0 6rpx 14rpx rgba(17, 17, 17, 0.16);
}

:global(.ny-large-text.profile-page) .profile-large-text-switch.is-active .profile-large-text-switch__knob {
  transform: translateX(68rpx);
}
</style>
