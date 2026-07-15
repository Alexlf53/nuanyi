<script setup lang="ts">
defineProps<{
  unreadCount?: number;
}>();

const emit = defineEmits<{
  tap: [];
}>();
</script>

<template>
  <button class="message-fab" aria-label="站内消息" @tap="emit('tap')">
    <text class="message-fab__icon">信</text>
    <text v-if="unreadCount" class="message-fab__badge">{{ unreadCount > 99 ? '99+' : unreadCount }}</text>
  </button>
</template>

<style scoped lang="scss">
.message-fab {
  position: fixed;
  z-index: 20;
  right: 24rpx;
  bottom: calc(150rpx + env(safe-area-inset-bottom));
  display: flex;
  width: 80rpx;
  height: 80rpx;
  align-items: center;
  justify-content: center;
  border-radius: var(--ny-radius-pill);
  background: rgba(16, 167, 163, 0.68);
  color: var(--ny-color-on-primary);
}

.message-fab__icon {
  color: var(--ny-color-on-primary);
  font-size: 30rpx;
  font-weight: 800;
  line-height: 1;
}

.message-fab__badge {
  position: absolute;
  top: -8rpx;
  right: -8rpx;
  min-width: 32rpx;
  height: 32rpx;
  border-radius: 999rpx;
  background: #ef4444;
  color: #ffffff;
  font-size: 20rpx;
  line-height: 32rpx;
  padding: 0 8rpx;
}

:global(.ny-large-text) .message-fab__icon {
  font-size: var(--ny-font-assist-size);
}

:global(.ny-large-text) .message-fab__badge {
  min-width: 40rpx;
  height: 40rpx;
  font-size: var(--ny-font-tag-size);
  line-height: 40rpx;
}
</style>
