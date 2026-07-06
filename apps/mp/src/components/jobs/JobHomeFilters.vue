<script setup lang="ts">
import type { JobExpectation } from '@/types/models';
import {
  getExpectationAriaLabel,
  getQuickFilterToast,
  getSelectedFilterCountText,
  quickFilters
} from '@/pages/jobs/job-view';

defineProps<{
  currentCity: string;
  expectations: JobExpectation[];
  selectedFilterCount: number;
  selectedQuickFilter: string;
}>();

defineEmits<{
  toast: [title: string];
  openExpectations: [];
}>();
</script>

<template>
  <view class="job-home-filters">
    <view class="job-home-filters__expectations">
      <scroll-view class="job-home-filters__expectation-scroll" scroll-x>
        <text
          v-for="(item, index) in expectations"
          :key="item.id"
          class="job-home-filters__expectation"
          :class="{ 'is-active': item.isCurrent }"
          :aria-label="getExpectationAriaLabel(item, index, expectations.length)"
        >
          {{ item.title }}
        </text>
      </scroll-view>
      <view class="job-home-filters__actions">
        <button class="job-home-filters__icon-button" aria-label="新增求职期望" @tap="$emit('openExpectations')">
          <view class="job-home-filters__icon job-home-filters__icon--add" aria-hidden="true">
            <view class="job-home-filters__plus-line job-home-filters__plus-line--horizontal" />
            <view class="job-home-filters__plus-line job-home-filters__plus-line--vertical" />
          </view>
        </button>
        <button class="job-home-filters__icon-button" aria-label="搜索职位" @tap="$emit('toast', '搜索职位功能准备中')">
          <view class="job-home-filters__icon job-home-filters__icon--search" aria-hidden="true">
            <view class="job-home-filters__search-ring" />
            <view class="job-home-filters__search-handle" />
          </view>
        </button>
      </view>
    </view>

    <view class="job-home-filters__filters">
      <view class="job-home-filters__quick">
        <text
          v-for="filter in quickFilters"
          :key="filter"
          class="job-home-filters__quick-item"
          :class="{ 'is-active': filter === selectedQuickFilter }"
          @tap="filter === selectedQuickFilter ? undefined : $emit('toast', getQuickFilterToast(filter))"
        >
          {{ filter }}
        </text>
      </view>
      <view class="job-home-filters__filter-actions">
        <button class="job-home-filters__filter-chip" @tap="$emit('toast', '城市切换功能准备中')">{{ currentCity }}</button>
        <button class="job-home-filters__filter-chip" @tap="$emit('toast', '筛选功能准备中')">筛选{{ getSelectedFilterCountText(selectedFilterCount) }}</button>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.job-home-filters {
  position: sticky;
  z-index: 10;
  top: 0;
  border-bottom: 1rpx solid rgba(229, 231, 235, 0.68);
  background: var(--ny-color-card-bg);
}

.job-home-filters__expectations {
  display: flex;
  align-items: center;
  gap: 14rpx;
  padding: 24rpx 28rpx 14rpx;
}

.job-home-filters__expectation-scroll {
  flex: 1;
  min-width: 0;
  white-space: nowrap;
}

.job-home-filters__expectation {
  display: inline-flex;
  margin-right: 44rpx;
  color: var(--ny-color-text-muted);
  font-size: var(--ny-font-body-size);
  font-weight: 600;
  line-height: var(--ny-font-body-line);
}

.job-home-filters__expectation.is-active {
  color: var(--ny-color-title);
  font-size: var(--ny-font-section-size);
  font-weight: 900;
}

.job-home-filters__actions {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 4rpx;
}

.job-home-filters__icon-button {
  display: flex;
  width: 72rpx;
  height: 72rpx;
  align-items: center;
  justify-content: center;
  color: var(--ny-color-title);
  font-weight: 900;
  line-height: 1;
}

.job-home-filters__icon {
  position: relative;
  display: block;
  width: 40rpx;
  height: 40rpx;
}

.job-home-filters__icon--search {
  width: 40rpx;
  height: 40rpx;
}

.job-home-filters__plus-line,
.job-home-filters__search-ring,
.job-home-filters__search-handle {
  position: absolute;
  background: currentcolor;
}

.job-home-filters__plus-line {
  left: 50%;
  top: 50%;
  border-radius: 999rpx;
  transform: translate(-50%, -50%);
}

.job-home-filters__plus-line--horizontal {
  width: 36rpx;
  height: 4rpx;
}

.job-home-filters__plus-line--vertical {
  width: 4rpx;
  height: 36rpx;
}

.job-home-filters__search-ring {
  left: 3rpx;
  top: 3rpx;
  width: 24rpx;
  height: 24rpx;
  border: 4rpx solid currentcolor;
  border-radius: 999rpx;
  background: transparent;
}

.job-home-filters__search-handle {
  right: 3rpx;
  bottom: 5rpx;
  width: 18rpx;
  height: 4rpx;
  border-radius: 999rpx;
  transform: rotate(45deg);
  transform-origin: center;
}

.job-home-filters__filters {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
  padding: 0 28rpx;
}

.job-home-filters__quick,
.job-home-filters__filter-actions {
  display: flex;
  align-items: center;
  gap: 32rpx;
}

.job-home-filters__quick {
  flex: 1;
}

.job-home-filters__quick-item {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-secondary-size);
  font-weight: 600;
  line-height: 64rpx;
}

.job-home-filters__quick-item.is-active {
  color: var(--ny-color-title);
  font-weight: 900;
}

.job-home-filters__filter-actions {
  flex-shrink: 0;
  gap: 16rpx;
}

.job-home-filters__filter-chip {
  display: flex;
  min-width: 96rpx;
  height: 56rpx;
  align-items: center;
  justify-content: center;
  border: 1rpx solid rgba(229, 231, 235, 0.84);
  border-radius: var(--ny-radius-control);
  background: var(--ny-color-filter-bg);
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  font-weight: 500;
}

:global(.ny-large-text.jobs-page) .job-home-filters__expectations {
  align-items: center;
  flex-direction: row;
  gap: 18rpx;
  padding: 24rpx 16rpx 8rpx;
}

:global(.ny-large-text.jobs-page) .job-home-filters__expectation-scroll {
  max-width: 456rpx;
}

:global(.ny-large-text.jobs-page) .job-home-filters__expectation {
  margin-right: 32rpx;
}

:global(.ny-large-text.jobs-page) .job-home-filters__icon-button {
  width: 112rpx;
  height: 112rpx;
  border: 1rpx solid var(--ny-color-border);
  border-radius: var(--ny-radius-pill);
  background: var(--ny-color-card-bg);
}

:global(.ny-large-text.jobs-page) .job-home-filters__actions {
  gap: 16rpx;
}

:global(.ny-large-text.jobs-page) .job-home-filters__filters {
  align-items: flex-start;
  flex-direction: column;
  gap: 8rpx;
  padding: 0 16rpx 20rpx;
}

:global(.ny-large-text.jobs-page) .job-home-filters__quick {
  width: 100%;
  flex: none;
  gap: 40rpx;
  overflow: visible;
}

:global(.ny-large-text.jobs-page) .job-home-filters__quick-item {
  position: relative;
  line-height: 72rpx;
}

:global(.ny-large-text.jobs-page) .job-home-filters__quick-item.is-active::after {
  position: absolute;
  right: 0;
  bottom: 6rpx;
  left: 0;
  height: 6rpx;
  border-radius: var(--ny-radius-pill);
  background: var(--ny-color-primary);
  content: "";
}

:global(.ny-large-text.jobs-page) .job-home-filters__filter-actions {
  width: auto;
  flex-wrap: wrap;
  gap: 20rpx;
}

:global(.ny-large-text.jobs-page) .job-home-filters__filter-chip {
  min-width: 172rpx;
  height: 80rpx;
  border: 0;
  border-radius: 24rpx;
  padding: 0 24rpx;
  font-size: 34rpx;
  line-height: 48rpx;
}
</style>
