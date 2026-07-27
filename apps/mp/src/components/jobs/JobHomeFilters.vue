<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { MiniappJobListQuery } from '@/adapters/miniapp-job-api';
import { requireMiniappLogin } from '@/adapters/miniapp-auth-gate';
import { hasMiniappSession } from '@/adapters/miniapp-session';

export interface JobHomeExpectationTab {
  id: string;
  title: string;
  workCity: string;
  isCurrent: boolean;
}

const props = defineProps<{
  query: MiniappJobListQuery;
  expectations: JobHomeExpectationTab[];
  expectationState: 'loading' | 'ready' | 'empty' | 'error';
  expectationError?: string;
  expectationActionPending: boolean;
  nearbyAvailable: boolean;
  isRefreshing: boolean;
  refreshSuccessVisible: boolean;
}>();

const emit = defineEmits<{
  apply: [query: MiniappJobListQuery];
  selectExpectation: [expectationId: string];
  retryExpectations: [];
  refresh: [];
}>();

const selectedSort = ref(props.query.sort ?? 'recommended');

watch(() => props.query.sort, (sort) => {
  selectedSort.value = sort ?? 'recommended';
});

const activeExpectationTabId = computed(() => {
  const selected = props.expectations.find((item) => item.isCurrent);
  return selected ? `expectation-tab-${selected.id}` : '';
});

const selectedExpectation = computed(() => props.expectations.find((item) => item.isCurrent));
const selectedExpectationCity = computed(() => selectedExpectation.value?.workCity || props.query.city || '城市');

function openCityPage() {
  const city = encodeURIComponent(selectedExpectationCity.value === '城市' ? '' : selectedExpectationCity.value);
  uni.navigateTo({ url: `/pages/jobs/city?city=${city}` });
}

function openFilterPage() {
  const query = encodeURIComponent(JSON.stringify({
    keyword: props.query.keyword,
    city: props.query.city,
    experienceRequirement: props.query.experienceRequirement,
    educationRequirement: props.query.educationRequirement,
    salaryRange: props.query.salaryRange,
    companyNature: props.query.companyNature,
    companySize: props.query.companySize,
    disabilityType: props.query.disabilityType,
    disabilityLevel: props.query.disabilityLevel,
  }));
  uni.navigateTo({ url: `/pages/jobs/filters?query=${query}` });
}

function openExpectations() {
  uni.navigateTo({ url: '/pages/jobs/expectations' });
}

function openSearchPage() {
  uni.navigateTo({ url: '/pages/jobs/search' });
}

function selectLatest() {
  selectedSort.value = 'latest';
  emit('apply', { ...props.query, sort: 'latest' });
}

function selectNearby() {
  if (!props.nearbyAvailable) {
    if (!requireMiniappLogin('/pages/jobs/index')) {
      return;
    }

    uni.showModal({
      title: '住址提醒',
      content: '暂未维护家庭住址信息，是否前往添加住址？',
      cancelText: '取消',
      confirmText: '前往添加住址',
      success: ({ confirm }) => {
        if (confirm) {
          uni.navigateTo({ url: '/pages/profile/address' });
        }
      }
    });
    return;
  }

  selectedSort.value = 'nearby';
  emit('apply', { ...props.query, sort: 'nearby' });
}

function selectRecommended() {
  if (!hasMiniappSession()) {
    requireMiniappLogin('/pages/jobs/index');
    return;
  }

  selectedSort.value = 'recommended';
  emit('apply', { ...props.query, sort: 'recommended' });
}
</script>

<template>
  <view class="job-home-filters">
    <view class="job-home-filters__expectation-row" aria-label="求职期望">
      <scroll-view class="job-home-filters__expectation-tabs" scroll-x :scroll-into-view="activeExpectationTabId" scroll-with-animation>
        <view v-if="expectationState === 'loading'" class="job-home-filters__expectation-state" role="status">正在同步求职期望</view>
        <view v-else-if="expectationState === 'error'" class="job-home-filters__expectation-state is-error" role="alert">
          <text>{{ expectationError || '求职期望加载失败' }}</text>
          <button class="job-home-filters__expectation-retry" aria-label="重试加载求职期望" @tap="emit('retryExpectations')">重试</button>
        </view>
        <view v-else-if="expectationState === 'empty' || !expectations.length" class="job-home-filters__expectation-state">请先添加职位期望</view>
        <template v-else>
          <button
            v-for="item in expectations"
            :id="`expectation-tab-${item.id}`"
            :key="item.id"
            class="job-home-filters__expectation-tab"
            :class="{ 'is-active': item.isCurrent }"
            :aria-label="`${item.title}${item.isCurrent ? '当前期望' : '切换为当前期望'}`"
            :aria-selected="item.isCurrent"
            @tap="emit('selectExpectation', item.id)"
          >
            {{ item.title }}
          </button>
        </template>
      </scroll-view>
      <button class="job-home-filters__icon-button" aria-label="新增职位期望" @tap="openExpectations">
        <text aria-hidden="true">+</text>
      </button>
      <button class="job-home-filters__icon-button" aria-label="搜索职位" @tap="openSearchPage">
        <view class="job-home-filters__search-icon" aria-hidden="true" />
      </button>
    </view>

    <view class="job-home-filters__sort-row">
      <view class="job-home-filters__sort-tabs" role="tablist" aria-label="职位排序">
        <text class="job-home-filters__sort-tab" :class="{ 'is-active': selectedSort === 'recommended' }" role="tab" :aria-selected="selectedSort === 'recommended'" @tap="selectRecommended">推荐</text>
        <text
          class="job-home-filters__sort-tab"
          :class="{ 'is-active': selectedSort === 'nearby', 'is-disabled': !nearbyAvailable }"
          role="tab"
          :aria-selected="selectedSort === 'nearby'"
          :aria-disabled="!nearbyAvailable"
          @tap="selectNearby"
        >附近</text>
        <text class="job-home-filters__sort-tab is-latest" :class="{ 'is-active': selectedSort === 'latest' }" role="tab" :aria-selected="selectedSort === 'latest'" @tap="selectLatest">最新</text>
      </view>
      <view class="job-home-filters__sort-actions">
        <button class="job-home-filters__city-chip" aria-label="选择工作城市" @tap="openCityPage">
          {{ selectedExpectationCity }}
          <text class="job-home-filters__chip-caret" aria-hidden="true" />
        </button>
        <button class="job-home-filters__filter-chip" aria-label="打开职位筛选" @tap="openFilterPage">
          <view class="job-home-filters__filter-icon" aria-hidden="true">
            <view />
            <view />
            <view />
          </view>
        </button>
        <view class="job-home-filters__refresh-control" :class="{ 'is-disabled': isRefreshing || refreshSuccessVisible }" role="button" aria-label="刷新职位列表" :aria-disabled="isRefreshing || refreshSuccessVisible" @tap="emit('refresh')">
          <view class="job-home-filters__refresh-icon" aria-hidden="true" />
        </view>
      </view>
    </view>

  </view>
</template>

<style scoped lang="scss">
.job-home-filters {
  position: sticky;
  z-index: 10;
  top: 0;
  background: var(--ny-color-card-bg);
  padding: 12rpx 28rpx 16rpx;
}

.job-home-filters__expectation-row,
.job-home-filters__sort-row,
.job-home-filters__sort-tabs,
.job-home-filters__sort-actions {
  display: flex;
  align-items: center;
}

.job-home-filters__expectation-row {
  min-height: 72rpx;
  gap: 8rpx;
}

.job-home-filters__expectation-tabs {
  box-sizing: border-box;
  min-width: 0;
  flex: 1;
  width: 0;
  height: 72rpx;
  white-space: nowrap;
}

.job-home-filters__expectation-state {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 12rpx;
  color: var(--ny-color-text-muted);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.job-home-filters__expectation-state.is-error {
  color: var(--ny-color-danger);
}

.job-home-filters__expectation-retry {
  min-height: 52rpx;
  border: 0;
  border-radius: var(--ny-radius-control);
  background: var(--ny-color-filter-bg);
  color: var(--ny-color-primary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
  padding: 0 16rpx;
}

.job-home-filters__city-state {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  color: var(--ny-color-text-muted);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.job-home-filters__city-state.is-error {
  color: var(--ny-color-danger);
}

.job-home-filters__city-retry,
.job-home-filters__cancel,
.job-home-filters__clear {
  min-height: 56rpx;
  border: 0;
  border-radius: var(--ny-radius-control);
  background: var(--ny-color-filter-bg);
  color: var(--ny-color-primary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
  padding: 0 18rpx;
}

.job-home-filters__city-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12rpx;
}

.job-home-filters__unsupported-filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10rpx;
  color: var(--ny-color-text-muted);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.job-home-filters__unsupported-item {
  border-radius: var(--ny-radius-control);
  background: var(--ny-color-filter-bg);
  color: var(--ny-color-text-tertiary);
  padding: 6rpx 12rpx;
}

.job-home-filters__filter-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12rpx;
}

.job-home-filters__expectation-tab,
.job-home-filters__sort-tab,
.job-home-filters__icon-button,
.job-home-filters__field,
.job-home-filters__picker {
  min-width: 0;
  border: 1rpx solid rgba(229, 231, 235, 0.84);
  background: var(--ny-color-filter-bg);
  color: var(--ny-color-title);
  font-size: var(--ny-font-secondary-size);
  line-height: var(--ny-font-secondary-line);
}

.job-home-filters__expectation-tab,
.job-home-filters__sort-tab,
.job-home-filters__icon-button,
.job-home-filters__apply {
  min-height: 64rpx;
  border: 0;
  border-radius: var(--ny-radius-control);
  color: var(--ny-color-primary);
  font-size: var(--ny-font-assist-size);
  font-weight: 700;
  line-height: var(--ny-font-assist-line);
}

.job-home-filters__expectation-tab {
  display: inline-flex;
  vertical-align: middle;
  flex: 0 0 auto;
  border-radius: 0;
  background: transparent;
  color: var(--ny-color-text-muted);
  font-size: 30rpx;
  font-weight: 500;
  padding: 0 8rpx 8rpx;
}

.job-home-filters__expectation-tab:first-child {
  padding-left: 0;
}

.job-home-filters__expectation-tab.is-active {
  color: var(--ny-color-title);
  font-size: 34rpx;
  font-weight: 800;
}

.job-home-filters__icon-button {
  display: flex;
  width: 64rpx;
  flex: 0 0 64rpx;
  align-items: center;
  justify-content: center;
  padding: 0;
  background: transparent;
  color: var(--ny-color-title);
  font-size: 40rpx;
}

.job-home-filters__sort-row {
  min-height: 76rpx;
  justify-content: space-between;
  gap: 16rpx;
  padding-top: 8rpx;
}

.job-home-filters__sort-tabs {
  min-width: 0;
  gap: 24rpx;
  overflow-x: auto;
  white-space: nowrap;
}

.job-home-filters__sort-actions {
  flex: 0 0 auto;
  gap: 12rpx;
}

.job-home-filters__sort-tab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  min-height: 0;
  border-radius: 0;
  background: transparent;
  padding: 8rpx 0;
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-secondary-size);
  font-weight: 400;
  line-height: var(--ny-font-secondary-line);
}

.job-home-filters__sort-tab.is-active {
  color: var(--ny-color-title);
  font-weight: 700;
}

.job-home-filters__sort-tab.is-disabled {
  color: var(--ny-color-text-tertiary);
}

.job-home-filters__apply {
  background: var(--ny-color-primary);
  color: #fff;
  padding: 0 24rpx;
}

.job-home-filters__search-icon {
  position: relative;
  width: 24rpx;
  height: 24rpx;
  border: 4rpx solid currentColor;
  border-radius: 50%;
  box-sizing: border-box;
}

.job-home-filters__search-icon::after {
  position: absolute;
  right: -7rpx;
  bottom: -5rpx;
  width: 10rpx;
  height: 4rpx;
  border-radius: 2rpx;
  background: currentColor;
  content: '';
  transform: rotate(45deg);
  transform-origin: left center;
}

.job-home-filters__city-chip,
.job-home-filters__filter-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 56rpx;
  border: 0;
  border-radius: var(--ny-radius-control);
  background: var(--ny-color-filter-bg);
  color: var(--ny-color-title);
  font-size: var(--ny-font-tag-size);
  line-height: var(--ny-font-tag-line);
  padding: 0 18rpx;
}

.job-home-filters__filter-chip {
  width: 56rpx;
  padding: 0;
}

.job-home-filters__filter-icon {
  display: flex;
  width: 28rpx;
  height: 28rpx;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5rpx;
}

.job-home-filters__filter-icon view {
  display: block;
  height: 3rpx;
  border-radius: 3rpx;
  background: currentColor;
}

.job-home-filters__filter-icon view:nth-child(1) { width: 28rpx; }
.job-home-filters__filter-icon view:nth-child(2) { width: 20rpx; }
.job-home-filters__filter-icon view:nth-child(3) { width: 12rpx; }

.job-home-filters__refresh-control {
  display: flex;
  width: 56rpx;
  height: 56rpx;
  align-items: center;
  justify-content: center;
  color: var(--ny-color-text-secondary);
  border-radius: var(--ny-radius-control);
  background: var(--ny-color-filter-bg);
}

.job-home-filters__refresh-control.is-disabled {
  opacity: 0.55;
}

.job-home-filters__refresh-icon {
  position: relative;
  width: 29rpx;
  height: 29rpx;
  border: 4rpx solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
}

.job-home-filters__refresh-icon::after {
  position: absolute;
  top: 0;
  right: -4rpx;
  width: 10rpx;
  height: 10rpx;
  border-top: 4rpx solid currentColor;
  border-right: 4rpx solid currentColor;
  content: '';
  transform: rotate(108deg);
}

.job-home-filters__chip-caret {
  display: inline-block;
  width: 0;
  height: 0;
  margin-left: 8rpx;
  border-top: 8rpx solid var(--ny-color-text-secondary);
  border-right: 6rpx solid transparent;
  border-left: 6rpx solid transparent;
  vertical-align: middle;
}

.job-home-filters__field {
  height: 72rpx;
  border-radius: var(--ny-radius-control);
  padding: 0 20rpx;
}

.job-home-filters__picker {
  display: flex;
  height: 72rpx;
  align-items: center;
  border-radius: var(--ny-radius-control);
  padding: 0 20rpx;
}

.job-home-filters__apply {
  align-self: flex-end;
  min-width: 160rpx;
}

:global(.ny-large-text.jobs-page) .job-home-filters {
  padding: 20rpx 16rpx 24rpx;
}

:global(.ny-large-text.jobs-page) .job-home-filters__expectation-row,
:global(.ny-large-text.jobs-page) .job-home-filters__sort-row,
:global(.ny-large-text.jobs-page) .job-home-filters__sort-tabs,
:global(.ny-large-text.jobs-page) .job-home-filters__sort-actions {
  align-items: center;
}

:global(.ny-large-text.jobs-page) .job-home-filters__field,
:global(.ny-large-text.jobs-page) .job-home-filters__picker {
  width: auto;
  height: 96rpx;
  font-size: 34rpx;
  line-height: 48rpx;
}

:global(.ny-large-text.jobs-page) .job-home-filters__expectation-tab,
:global(.ny-large-text.jobs-page) .job-home-filters__sort-tab,
:global(.ny-large-text.jobs-page) .job-home-filters__icon-button,
:global(.ny-large-text.jobs-page) .job-home-filters__city-chip,
:global(.ny-large-text.jobs-page) .job-home-filters__filter-chip,
:global(.ny-large-text.jobs-page) .job-home-filters__apply {
  min-height: 88rpx;
  font-size: 32rpx;
  line-height: 48rpx;
}

:global(.ny-large-text.jobs-page) .job-home-filters__sort-tab {
  min-height: 0;
  font-size: 28rpx;
  line-height: 40rpx;
}

:global(.ny-large-text.jobs-page) .job-home-filters__city-chip,
:global(.ny-large-text.jobs-page) .job-home-filters__filter-chip {
  min-height: 64rpx;
  font-size: 28rpx;
  line-height: 40rpx;
}

:global(.ny-large-text.jobs-page) .job-home-filters__apply {
  align-self: stretch;
}
</style>
