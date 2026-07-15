<script setup lang="ts">
defineProps<{
  actionText?: string;
  lines: string[];
}>();

defineEmits<{
  action: [];
}>();
</script>

<template>
  <view class="record-notice ny-card">
    <text v-for="line in lines" :key="line">{{ line }}</text>
    <button v-if="actionText" class="ny-plain-button record-notice__action" :aria-label="actionText" @tap="$emit('action')">{{ actionText }}</button>
  </view>
</template>

<style scoped lang="scss">
.record-notice {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  margin-top: 20rpx;
  padding: 24rpx;
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.record-notice__action {
  align-self: flex-start;
  padding: 0 24rpx;
}
</style>
