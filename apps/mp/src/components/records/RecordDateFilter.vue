<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { formatRecordDateRange, getCurrentMonthDateRange, isValidRecordDateRange } from '@/pages/records/record-view';

interface RecordDateRange {
  startDate?: string;
  endDate?: string;
}

const props = defineProps<{ range: RecordDateRange }>();
const emit = defineEmits<{ change: [range: RecordDateRange] }>();
const open = ref(false);
const draftRange = ref<RecordDateRange>({ ...props.range });
const monthLabel = computed(() => formatRecordDateRange(props.range));

watch(() => props.range, (range) => {
  draftRange.value = { ...range };
}, { deep: true });

function openPicker() {
  draftRange.value = { ...props.range };
  open.value = true;
}

function setStartDate(event: { detail: { value: string } }) {
  draftRange.value.startDate = event.detail.value;
}

function setEndDate(event: { detail: { value: string } }) {
  draftRange.value.endDate = event.detail.value;
}

function applyRange() {
  if (!isValidRecordDateRange(draftRange.value)) {
    uni.showToast({ title: '开始日期不能晚于结束日期', icon: 'none' });
    return;
  }
  emit('change', { ...draftRange.value });
  open.value = false;
}

function resetMonth() {
  draftRange.value = getCurrentMonthDateRange();
}

function closePicker() {
  open.value = false;
}
</script>

<template>
  <view class="record-date-filter" role="group" aria-label="记录时间筛选">
    <button class="record-date-filter__bar" aria-label="打开记录日期筛选" @tap="openPicker">
      <text class="record-date-filter__month">{{ monthLabel }}</text>
      <text class="record-date-filter__action">筛选</text>
    </button>
    <view v-if="open" class="record-date-filter__sheet" role="dialog" aria-label="选择记录日期范围">
      <view class="record-date-filter__sheet-head">
        <text class="record-date-filter__sheet-title">选择时间范围</text>
        <button class="record-date-filter__close" aria-label="关闭日期筛选" @tap="closePicker">×</button>
      </view>
      <view class="record-date-filter__fields">
        <view class="record-date-filter__field-wrap">
          <text class="record-date-filter__field-label">开始日期</text>
          <picker mode="date" :value="draftRange.startDate" aria-label="开始日期" @change="setStartDate">
            <view class="record-date-filter__field">{{ draftRange.startDate || '选择开始日期' }}</view>
          </picker>
        </view>
        <text class="record-date-filter__separator">至</text>
        <view class="record-date-filter__field-wrap">
          <text class="record-date-filter__field-label">结束日期</text>
          <picker mode="date" :value="draftRange.endDate" aria-label="结束日期" @change="setEndDate">
            <view class="record-date-filter__field">{{ draftRange.endDate || '选择结束日期' }}</view>
          </picker>
        </view>
      </view>
      <view class="record-date-filter__sheet-actions">
        <button class="record-date-filter__secondary" aria-label="恢复当前月" @tap="resetMonth">当前月</button>
        <button class="record-date-filter__primary" aria-label="确定日期筛选" @tap="applyRange">确定</button>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.record-date-filter { position: relative; margin-top: 4rpx; }
.record-date-filter__bar { display: flex; width: 100%; min-height: 88rpx; align-items: center; justify-content: space-between; border: 1rpx solid var(--ny-color-border); border-radius: var(--ny-radius-card); background: var(--ny-color-card-bg); padding: 0 24rpx; text-align: left; }
.record-date-filter__month { color: var(--ny-color-title); font-size: var(--ny-font-body-size); font-weight: 700; line-height: var(--ny-font-body-line); }
.record-date-filter__action { color: var(--ny-color-primary); font-size: var(--ny-font-secondary-size); font-weight: 800; line-height: var(--ny-font-secondary-line); }
.record-date-filter__sheet { position: fixed; z-index: 30; right: 0; bottom: 0; left: 0; border-radius: 28rpx 28rpx 0 0; background: var(--ny-color-card-bg); box-shadow: 0 -12rpx 40rpx rgba(15, 23, 42, 0.12); padding: 28rpx var(--ny-page-padding-x) 36rpx; }
.record-date-filter__sheet-head, .record-date-filter__fields, .record-date-filter__sheet-actions { display: flex; align-items: center; }
.record-date-filter__sheet-head { justify-content: space-between; margin-bottom: 26rpx; }
.record-date-filter__sheet-title { color: var(--ny-color-title); font-size: var(--ny-font-section-size); font-weight: 800; line-height: var(--ny-font-section-line); }
.record-date-filter__close { width: 60rpx; min-height: 60rpx; border: 0; background: transparent; color: var(--ny-color-text-secondary); font-size: 44rpx; padding: 0; }
.record-date-filter__fields { gap: 14rpx; }
.record-date-filter__field-wrap { min-width: 0; flex: 1; }
.record-date-filter__field-label { display: block; margin-bottom: 10rpx; color: var(--ny-color-text-secondary); font-size: var(--ny-font-assist-size); line-height: var(--ny-font-assist-line); }
.record-date-filter__field { height: 86rpx; border: 1rpx solid var(--ny-color-border); border-radius: var(--ny-radius-control); background: var(--ny-color-filter-bg); color: var(--ny-color-title); font-size: var(--ny-font-body-size); line-height: 86rpx; padding: 0 18rpx; }
.record-date-filter__separator { margin-top: 34rpx; color: var(--ny-color-text-muted); font-size: var(--ny-font-body-size); }
.record-date-filter__sheet-actions { justify-content: flex-end; gap: 14rpx; margin-top: 30rpx; }
.record-date-filter__secondary, .record-date-filter__primary { min-height: 72rpx; border: 0; border-radius: var(--ny-radius-control); padding: 0 28rpx; font-size: var(--ny-font-secondary-size); font-weight: 700; line-height: var(--ny-font-secondary-line); }
.record-date-filter__secondary { background: var(--ny-color-filter-bg); color: var(--ny-color-primary); }
.record-date-filter__primary { background: var(--ny-color-primary); color: #fff; }
:global(.ny-large-text.records-page) .record-date-filter__bar { min-height: 104rpx; }
:global(.ny-large-text.records-page) .record-date-filter__month { font-size: 34rpx; line-height: 48rpx; }
</style>
