<script setup lang="ts">
import type { ListRuntimeState } from '@/types/models';

defineProps<{
  visible: boolean;
  value: ListRuntimeState;
  label: string;
}>();

const emit = defineEmits<{
  change: [state: ListRuntimeState];
}>();

const options: Array<{ label: string; value: ListRuntimeState }> = [
  { label: '正常', value: 'ready' },
  { label: '加载', value: 'loading' },
  { label: '空态', value: 'empty' },
  { label: '错误', value: 'error' }
];
</script>

<template>
  <view v-if="visible" class="runtime-mock-panel ny-card" :aria-label="`${label}运行态验收面板`">
    <text class="runtime-mock-panel__label">{{ label }}验收</text>
    <view class="runtime-mock-panel__options">
      <button
        v-for="item in options"
        :key="item.value"
        class="runtime-mock-panel__option"
        :aria-label="`${label}${item.label}`"
        :class="{ 'is-active': value === item.value }"
        @tap="emit('change', item.value)"
      >
        {{ item.label }}
      </button>
    </view>
  </view>
</template>

<style scoped lang="scss">
.runtime-mock-panel {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
  padding: 10rpx;
}

.runtime-mock-panel__label {
  color: var(--ny-color-text-muted);
  font-size: 24rpx;
  line-height: 36rpx;
}

.runtime-mock-panel__options {
  display: flex;
  gap: 8rpx;
}

.runtime-mock-panel__option {
  display: flex;
  min-width: 0;
  min-height: 64rpx;
  flex: 1;
  align-items: center;
  justify-content: center;
  border-radius: var(--ny-radius-control);
  color: var(--ny-color-text-secondary);
  font-size: 26rpx;
  font-weight: 700;
}

.runtime-mock-panel__option.is-active {
  background: var(--ny-color-primary-light);
  color: var(--ny-color-primary);
}
</style>
