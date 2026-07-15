<script setup lang="ts">
import { getQuickFilterToast, getSelectedFilterCountText, quickFilters } from '@/pages/jobs/job-view';

defineProps<{
  currentCity: string;
  selectedFilterCount: number;
  selectedQuickFilter: string;
}>();

defineEmits<{
  toast: [title: string];
}>();
</script>

<template>
  <view class="job-home-filters">
    <view class="job-home-filters__filters">
      <view class="job-home-filters__quick">
        <text
          v-for="filter in quickFilters"
          :key="filter"
          class="job-home-filters__quick-item"
          role="button"
          tabindex="0"
          :aria-label="`${filter}筛选${filter === selectedQuickFilter ? '，已选中' : ''}`"
          :class="{ 'is-active': filter === selectedQuickFilter }"
          @tap="filter === selectedQuickFilter ? undefined : $emit('toast', getQuickFilterToast(filter))"
        >
          {{ filter }}
        </text>
      </view>
      <view class="job-home-filters__filter-actions">
        <button class="job-home-filters__filter-chip" aria-label="切换城市" @tap="$emit('toast', '城市切换暂不可用')">{{ currentCity }}</button>
        <button class="job-home-filters__filter-chip" aria-label="打开职位筛选" @tap="$emit('toast', '筛选暂不可用')">筛选{{ getSelectedFilterCountText(selectedFilterCount) }}</button>
      </view>
    </view>

    <view class="job-home-filters__search-row">
      <button class="job-home-filters__search-bar" aria-label="搜索职位、公司或关键词" @tap="$emit('toast', '搜索职位功能暂不可用')">
        <view class="job-home-filters__icon job-home-filters__icon--search" aria-hidden="true">
          <view class="job-home-filters__search-ring" />
          <view class="job-home-filters__search-handle" />
        </view>
        <text class="job-home-filters__search-placeholder">搜索职位、公司或关键词</text>
        <text class="job-home-filters__search-readiness">暂不可用</text>
      </button>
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

.job-home-filters__search-ring,
.job-home-filters__search-handle {
  position: absolute;
  background: currentcolor;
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
  padding: 18rpx 28rpx 0;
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

.job-home-filters__search-row {
  padding: 14rpx 28rpx 20rpx;
}

.job-home-filters__search-bar {
  display: flex;
  width: 100%;
  min-height: 76rpx;
  align-items: center;
  gap: 16rpx;
  border: 1rpx solid rgba(229, 231, 235, 0.84);
  border-radius: var(--ny-radius-pill);
  background: var(--ny-color-filter-bg);
  color: var(--ny-color-text-muted);
  padding: 0 24rpx;
  text-align: left;
}

.job-home-filters__search-placeholder {
  flex: 1;
  color: var(--ny-color-text-muted);
  font-size: var(--ny-font-secondary-size);
  font-weight: 500;
  line-height: var(--ny-font-secondary-line);
  text-align: left;
}

.job-home-filters__search-readiness {
  flex-shrink: 0;
  color: var(--ny-color-primary);
  font-size: var(--ny-font-assist-size);
  font-weight: 700;
  line-height: var(--ny-font-assist-line);
}

:global(.ny-large-text.jobs-page) .job-home-filters__filters {
  align-items: flex-start;
  flex-direction: column;
  gap: 8rpx;
  padding: 18rpx 16rpx 0;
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

:global(.ny-large-text.jobs-page) .job-home-filters__search-row {
  padding: 18rpx 16rpx 24rpx;
}

:global(.ny-large-text.jobs-page) .job-home-filters__search-bar {
  min-height: 92rpx;
  border-radius: 28rpx;
  padding: 0 28rpx;
}

:global(.ny-large-text.jobs-page) .job-home-filters__search-placeholder {
  font-size: 34rpx;
  line-height: 48rpx;
}

:global(.ny-large-text.jobs-page) .job-home-filters__search-readiness {
  font-size: 30rpx;
  line-height: 44rpx;
}
</style>
