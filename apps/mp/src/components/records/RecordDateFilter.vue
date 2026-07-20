<script setup lang="ts">
import { ref, watch } from 'vue';

interface RecordDateRange {
  startDate?: string;
  endDate?: string;
}

const props = defineProps<{
  range: RecordDateRange;
}>();

const emit = defineEmits<{
  change: [range: RecordDateRange];
}>();

const draftRange = ref<RecordDateRange>({ ...props.range });

watch(() => props.range, (range) => {
  draftRange.value = { ...range };
}, { deep: true });

function setStartDate(event: { detail: { value: string } }) {
  draftRange.value.startDate = event.detail.value;
}

function setEndDate(event: { detail: { value: string } }) {
  draftRange.value.endDate = event.detail.value;
}

function applyRange() {
  emit('change', { ...draftRange.value });
}

function clearRange() {
  draftRange.value = {};
  applyRange();
}
</script>

<template>
  <view class="record-date-filter ny-card" role="group" aria-label="记录日期范围">
    <view class="record-date-filter__fields">
      <picker mode="date" :value="draftRange.startDate" aria-label="开始日期" @change="setStartDate">
        <text class="record-date-filter__date">{{ draftRange.startDate || '开始日期' }}</text>
      </picker>
      <text class="record-date-filter__separator">至</text>
      <picker mode="date" :value="draftRange.endDate" aria-label="结束日期" @change="setEndDate">
        <text class="record-date-filter__date">{{ draftRange.endDate || '结束日期' }}</text>
      </picker>
    </view>
    <view class="record-date-filter__actions">
      <button class="record-date-filter__action" aria-label="应用记录日期范围" @tap="applyRange">筛选</button>
      <button v-if="range.startDate || range.endDate" class="record-date-filter__clear" aria-label="清空记录日期范围" @tap="clearRange">清空</button>
    </view>
  </view>
</template>

<style scoped lang="scss">
.record-date-filter,
.record-date-filter__fields,
.record-date-filter__actions {
  display: flex;
  align-items: center;
}

.record-date-filter {
  justify-content: space-between;
  gap: 16rpx;
  padding: 20rpx 24rpx;
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.record-date-filter__fields {
  min-width: 0;
  flex: 1;
  gap: 10rpx;
}

.record-date-filter__date {
  color: var(--ny-color-title);
}

.record-date-filter__separator {
  color: var(--ny-color-text-muted);
}

.record-date-filter__actions {
  flex-shrink: 0;
  gap: 16rpx;
}

.record-date-filter__action,
.record-date-filter__clear {
  min-height: 52rpx;
  border: 0;
  background: transparent;
  color: var(--ny-color-primary);
  font-size: var(--ny-font-assist-size);
  font-weight: 800;
  line-height: var(--ny-font-assist-line);
  padding: 0;
}

.record-date-filter__clear {
  color: var(--ny-color-text-secondary);
}

:global(.ny-large-text.records-page) .record-date-filter {
  align-items: flex-start;
  flex-direction: column;
  border: 0;
  border-radius: 20rpx;
  background: var(--ny-color-filter-bg);
  padding: 20rpx 28rpx;
}

:global(.ny-large-text.records-page) .record-date-filter__fields,
:global(.ny-large-text.records-page) .record-date-filter__actions {
  flex-wrap: wrap;
  gap: 18rpx;
}

:global(.ny-large-text.records-page) .record-date-filter__date,
:global(.ny-large-text.records-page) .record-date-filter__separator,
:global(.ny-large-text.records-page) .record-date-filter__action,
:global(.ny-large-text.records-page) .record-date-filter__clear {
  font-size: 30rpx;
  line-height: 44rpx;
}
</style>
