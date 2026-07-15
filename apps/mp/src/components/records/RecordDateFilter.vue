<script setup lang="ts">
defineEmits<{
  change: [];
}>();
</script>

<template>
  <view class="record-date-filter ny-card">
    <text>日期范围：近 30 天</text>
    <text class="record-date-filter__action" role="button" tabindex="0" aria-label="更改记录日期" @tap="$emit('change')">更改</text>
  </view>
</template>

<style scoped lang="scss">
.record-date-filter {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 24rpx;
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.record-date-filter__action {
  color: var(--ny-color-primary);
  font-weight: 800;
}

:global(.ny-large-text.records-page) .record-date-filter {
  align-self: flex-start;
  border: 0;
  border-radius: 20rpx;
  background: var(--ny-color-filter-bg);
  padding: 8rpx 28rpx;
}
</style>
