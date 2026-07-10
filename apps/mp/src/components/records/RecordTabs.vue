<script setup lang="ts">
import type { RecordTab } from '@/pages/records/record-view';

defineProps<{
  activeTab: RecordTab;
  tabs: readonly RecordTab[];
}>();

defineEmits<{
  change: [tab: RecordTab];
}>();
</script>

<template>
  <view class="record-tabs" role="tablist" aria-label="记录分类">
    <button
      v-for="tab in tabs"
      :key="tab"
      class="record-tabs__tab"
      :class="{ 'is-active': activeTab === tab }"
      role="tab"
      :aria-label="`${tab}记录`"
      :aria-selected="activeTab === tab"
      @tap="$emit('change', tab)"
    >
      {{ tab }}
    </button>
  </view>
</template>

<style scoped lang="scss">
.record-tabs {
  display: flex;
  gap: 28rpx;
  padding: 4rpx 0 20rpx;
}

.record-tabs__tab {
  min-width: 112rpx;
  height: 72rpx;
  color: var(--ny-color-text-muted);
  font-size: var(--ny-font-section-size);
  font-weight: 700;
}

.record-tabs__tab.is-active {
  color: var(--ny-color-title);
  font-weight: 900;
}

:global(.ny-large-text.records-page) .record-tabs {
  gap: 32rpx;
  overflow-x: auto;
  padding: 8rpx 0 28rpx;
  white-space: nowrap;
}

:global(.ny-large-text.records-page) .record-tabs__tab {
  min-width: auto;
  height: 64rpx;
  flex: none;
  font-size: 42rpx;
  line-height: 56rpx;
}
</style>
