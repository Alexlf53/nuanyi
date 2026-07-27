<script setup lang="ts">
import { computed } from 'vue';
import { formatRecordMonth, getCurrentMonthDateRange, getMonthDateRange } from '@/pages/records/record-view';

interface RecordDateRange {
  startDate?: string;
  endDate?: string;
}

const props = defineProps<{ range: RecordDateRange }>();
const emit = defineEmits<{ change: [range: RecordDateRange] }>();
const monthLabel = computed(() => formatRecordMonth(props.range));
const monthValue = computed(() => props.range.startDate?.slice(0, 7) ?? getCurrentMonthDateRange().startDate.slice(0, 7));

function selectMonth(event: { detail: { value: string } }) {
  emit('change', getMonthDateRange(event.detail.value));
}
</script>

<template>
  <view class="record-date-filter" role="group" aria-label="记录时间筛选">
    <picker mode="date" fields="month" :value="monthValue" aria-label="选择记录月份" @change="selectMonth">
      <button class="record-date-filter__bar" aria-label="选择记录月份">
        <text class="record-date-filter__month">{{ monthLabel }}</text>
      </button>
    </picker>
  </view>
</template>

<style scoped lang="scss">
.record-date-filter { position: relative; margin-top: 4rpx; }
.record-date-filter__bar { display: flex; width: 100%; min-height: 88rpx; align-items: center; justify-content: space-between; border: 1rpx solid var(--ny-color-border); border-radius: var(--ny-radius-card); background: var(--ny-color-card-bg); padding: 0 24rpx; text-align: left; }
.record-date-filter__month { color: var(--ny-color-title); font-size: var(--ny-font-body-size); font-weight: 700; line-height: var(--ny-font-body-line); }
:global(.ny-large-text.records-page) .record-date-filter__bar { min-height: 104rpx; }
:global(.ny-large-text.records-page) .record-date-filter__month { font-size: 34rpx; line-height: 48rpx; }
</style>
