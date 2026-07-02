<script setup lang="ts">
const emit = defineEmits<{
  tap: [];
}>();
</script>

<template>
  <button class="message-fab" aria-label="客服与消息" @tap="emit('tap')">
    <text class="message-fab__icon">☏</text>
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
  font-size: 36rpx;
  font-weight: 800;
  line-height: 1;
}
</style>
