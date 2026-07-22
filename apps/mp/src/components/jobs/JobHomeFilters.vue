<script setup lang="ts">
import { ref, watch } from 'vue';
import { resumeEducationOptions, resumeWorkYearsOptions } from '@nuanyi/shared-kernel';
import type { MiniappJobListQuery } from '@/adapters/miniapp-job-api';

export interface JobHomeExpectationTab {
  id: string;
  title: string;
  workCity: string;
  isCurrent: boolean;
}

const props = defineProps<{
  query: MiniappJobListQuery;
  expectations: JobHomeExpectationTab[];
  expectationState: 'loading' | 'ready' | 'error';
  expectationError?: string;
  expectationActionPending: boolean;
}>();

const emit = defineEmits<{
  apply: [query: MiniappJobListQuery];
  selectExpectation: [expectationId: string];
  retryExpectations: [];
}>();

const draftQuery = ref<MiniappJobListQuery>({ ...props.query });
const activePanel = ref<'city' | 'filters' | null>(null);
const experienceOptions = resumeWorkYearsOptions;
const educationOptions = resumeEducationOptions;

watch(() => props.query, (query) => {
  draftQuery.value = { ...query };
}, { deep: true });

function applyQuery() {
  emit('apply', { ...draftQuery.value });
  activePanel.value = null;
}

function resetQuery() {
  draftQuery.value = {};
  applyQuery();
}

function openCityPanel() {
  draftQuery.value = { ...props.query };
  activePanel.value = 'city';
}

function openFilterPanel() {
  draftQuery.value = { ...props.query };
  activePanel.value = 'filters';
}

function applyCity() {
  emit('apply', { ...props.query, city: draftQuery.value.city });
  activePanel.value = null;
}

function applyFilters() {
  emit('apply', {
    ...props.query,
    experienceRequirement: draftQuery.value.experienceRequirement,
    educationRequirement: draftQuery.value.educationRequirement,
  });
  activePanel.value = null;
}

function selectExperience(event: { detail: { value: number } }) {
  draftQuery.value.experienceRequirement = experienceOptions[event.detail.value];
}

function selectEducation(event: { detail: { value: number } }) {
  draftQuery.value.educationRequirement = educationOptions[event.detail.value];
}

function openExpectations(mode: 'manage' | 'add' = 'manage') {
  const suffix = mode === 'add' ? '?mode=add' : '';
  uni.navigateTo({ url: `/pages/jobs/expectations${suffix}` });
}
</script>

<template>
  <view class="job-home-filters">
    <view class="job-home-filters__expectation-row" aria-label="求职期望">
      <view class="job-home-filters__expectation-tabs">
        <view v-if="expectationState === 'loading'" class="job-home-filters__expectation-state" role="status">正在同步求职期望</view>
        <view v-else-if="expectationState === 'error'" class="job-home-filters__expectation-state is-error" role="alert">
          <text>{{ expectationError || '求职期望加载失败' }}</text>
          <button class="job-home-filters__expectation-retry" aria-label="重试加载求职期望" @tap="emit('retryExpectations')">重试</button>
        </view>
        <view v-else-if="!expectations.length" class="job-home-filters__expectation-state">尚未设置求职期望</view>
        <template v-else>
          <button
            v-for="item in expectations"
            :key="item.id"
            class="job-home-filters__expectation-tab"
            :class="{ 'is-active': item.isCurrent, 'is-pending': expectationActionPending }"
            :aria-label="`${item.title}${item.isCurrent ? '当前期望' : '切换为当前期望'}`"
            :aria-selected="item.isCurrent"
            :disabled="expectationActionPending"
            @tap="emit('selectExpectation', item.id)"
          >
            {{ item.title }}<text v-if="item.workCity"> · {{ item.workCity }}</text>
          </button>
        </template>
      </view>
      <button class="job-home-filters__icon-button" aria-label="新增职位期望" @tap="openExpectations('add')">
        <text aria-hidden="true">+</text>
      </button>
      <button class="job-home-filters__icon-button is-disabled" disabled aria-label="搜索职位（搜索页待接入）">
        <view class="job-home-filters__search-icon" aria-hidden="true" />
      </button>
    </view>

    <view class="job-home-filters__sort-row" role="tablist" aria-label="职位排序">
      <button class="job-home-filters__sort-tab is-active" role="tab" aria-selected="true">全部（推荐）</button>
      <button class="job-home-filters__sort-tab is-disabled" role="tab" aria-selected="false" disabled>附近</button>
      <button class="job-home-filters__sort-tab is-disabled" role="tab" aria-selected="false" disabled>最新</button>
    </view>

    <view class="job-home-filters__actions">
      <button class="job-home-filters__city-chip" aria-label="选择工作城市" :aria-expanded="activePanel === 'city'" @tap="openCityPanel">
        {{ draftQuery.city || '城市' }}
      </button>
      <button class="job-home-filters__filter-chip" aria-label="打开职位筛选" :aria-expanded="activePanel === 'filters'" @tap="openFilterPanel">
        筛选
      </button>
      <button v-if="query.keyword || query.city || query.experienceRequirement || query.educationRequirement" class="job-home-filters__reset" aria-label="清空职位搜索条件" @tap="resetQuery">
        清空
      </button>
    </view>

    <view v-if="activePanel === 'city'" class="job-home-filters__panel" role="group" aria-label="工作城市">
      <input v-model="draftQuery.city" class="job-home-filters__field" aria-label="工作城市" placeholder="工作城市，如杭州市" />
      <button class="job-home-filters__apply" aria-label="应用工作城市" @tap="applyCity">应用城市</button>
    </view>

    <view v-if="activePanel === 'filters'" class="job-home-filters__panel" role="group" aria-label="职位筛选条件">
      <picker class="job-home-filters__picker" :range="experienceOptions" aria-label="经验要求" @change="selectExperience">
        <text>{{ draftQuery.experienceRequirement || '经验不限' }}</text>
      </picker>
      <picker class="job-home-filters__picker" :range="educationOptions" aria-label="学历要求" @change="selectEducation">
        <text>{{ draftQuery.educationRequirement || '学历不限' }}</text>
      </picker>
      <button class="job-home-filters__apply" aria-label="应用职位筛选条件" @tap="applyFilters">应用筛选</button>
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
  padding: 18rpx 28rpx 20rpx;
}

.job-home-filters__expectation-row,
.job-home-filters__sort-row,
.job-home-filters__actions {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.job-home-filters__expectation-row {
  min-height: 72rpx;
  gap: 12rpx;
}

.job-home-filters__expectation-tabs {
  display: flex;
  min-width: 0;
  flex: 1;
  align-items: center;
  gap: 12rpx;
  overflow-x: auto;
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
.job-home-filters__city-chip,
.job-home-filters__filter-chip,
.job-home-filters__reset,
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
  flex: 0 0 auto;
  border-radius: 0;
  background: transparent;
  padding: 0 8rpx 8rpx;
}

.job-home-filters__expectation-tab.is-active {
  border-bottom: 4rpx solid var(--ny-color-primary);
  color: var(--ny-color-title);
}

.job-home-filters__icon-button {
  display: flex;
  width: 64rpx;
  flex: 0 0 64rpx;
  align-items: center;
  justify-content: center;
  padding: 0;
  background: var(--ny-color-filter-bg);
  font-size: 40rpx;
}

.job-home-filters__sort-row {
  margin-top: 12rpx;
  border-bottom: 1rpx solid rgba(229, 231, 235, 0.68);
  padding-bottom: 4rpx;
}

.job-home-filters__sort-tab {
  flex: 0 0 auto;
  border-radius: 0;
  background: transparent;
  padding: 0 12rpx 8rpx;
}

.job-home-filters__sort-tab.is-active {
  border-bottom: 4rpx solid var(--ny-color-primary);
  color: var(--ny-color-title);
}

.job-home-filters__icon-button.is-disabled,
.job-home-filters__sort-tab.is-disabled {
  color: var(--ny-color-text-tertiary);
  opacity: 0.62;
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
  border: 4rpx solid var(--ny-color-primary);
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
  background: var(--ny-color-primary);
  content: '';
  transform: rotate(45deg);
  transform-origin: left center;
}

.job-home-filters__actions {
  justify-content: flex-start;
  margin-top: 16rpx;
}

.job-home-filters__city-chip,
.job-home-filters__filter-chip,
.job-home-filters__reset {
  background: var(--ny-color-filter-bg);
  padding: 0 24rpx;
}

.job-home-filters__reset {
  margin-left: auto;
  background: transparent;
  padding: 0 8rpx;
}

.job-home-filters__panel {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  margin-top: 16rpx;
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
:global(.ny-large-text.jobs-page) .job-home-filters__actions {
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
:global(.ny-large-text.jobs-page) .job-home-filters__reset,
:global(.ny-large-text.jobs-page) .job-home-filters__apply {
  min-height: 88rpx;
  font-size: 32rpx;
  line-height: 48rpx;
}

:global(.ny-large-text.jobs-page) .job-home-filters__city-chip,
:global(.ny-large-text.jobs-page) .job-home-filters__filter-chip,
:global(.ny-large-text.jobs-page) .job-home-filters__reset {
  text-align: left;
}

:global(.ny-large-text.jobs-page) .job-home-filters__apply {
  align-self: stretch;
}
</style>
