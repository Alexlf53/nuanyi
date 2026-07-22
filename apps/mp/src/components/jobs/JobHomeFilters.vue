<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { resumeEducationOptions, resumeWorkYearsOptions } from '@nuanyi/shared-kernel';
import type { AdministrativeDivisionDto } from '@nuanyi/shared-kernel';
import type { MiniappJobListQuery } from '@/adapters/miniapp-job-api';
import type { JobHomeCityDraft } from '@/pages/jobs/useJobsHomeController';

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
  cityPanelState: 'idle' | 'loading' | 'ready' | 'error' | 'empty';
  cityPanelError?: string;
  cityProvinceOptions: AdministrativeDivisionDto[];
  cityCityOptions: AdministrativeDivisionDto[];
  cityDistrictOptions: AdministrativeDivisionDto[];
  cityDraft: JobHomeCityDraft;
  nearbyAvailable: boolean;
}>();

const emit = defineEmits<{
  apply: [query: MiniappJobListQuery];
  selectExpectation: [expectationId: string];
  retryExpectations: [];
  openCityPanel: [];
  selectCityProvince: [code: string];
  selectCityCity: [code: string];
  selectCityDistrict: [code: string];
  cancelCityPanel: [];
  applyCitySelection: [];
  clearCitySelection: [];
  clearAllQuery: [];
  retryCityPanel: [];
}>();

const draftQuery = ref<MiniappJobListQuery>({ ...props.query });
const activePanel = ref<'city' | 'filters' | null>(null);
const experienceOptions = resumeWorkYearsOptions;
const educationOptions = resumeEducationOptions;
const provinceNames = computed(() => props.cityProvinceOptions.map((item) => item.name));
const cityNames = computed(() => props.cityCityOptions.map((item) => item.name));
const districtNames = computed(() => props.cityDistrictOptions.map((item) => item.name));

watch(() => props.query, (query) => {
  draftQuery.value = { ...query };
}, { deep: true });

function applyQuery() {
  emit('apply', { ...draftQuery.value });
  activePanel.value = null;
}

function openCityPanel() {
  draftQuery.value = { ...props.query };
  activePanel.value = 'city';
  emit('openCityPanel');
}

function openFilterPanel() {
  draftQuery.value = { ...props.query };
  activePanel.value = 'filters';
}

function applyCity() {
  emit('applyCitySelection');
  activePanel.value = null;
}

function cancelCity() {
  emit('cancelCityPanel');
  activePanel.value = null;
}

function clearCity() {
  emit('clearCitySelection');
  activePanel.value = null;
}

function selectProvince(event: { detail: { value: number } }) {
  const province = props.cityProvinceOptions[event.detail.value];
  if (province) {
    emit('selectCityProvince', province.code);
  }
}

function selectCity(event: { detail: { value: number } }) {
  const city = props.cityCityOptions[event.detail.value];
  if (city) {
    emit('selectCityCity', city.code);
  }
}

function selectDistrict(event: { detail: { value: number } }) {
  const district = props.cityDistrictOptions[event.detail.value];
  if (district) {
    emit('selectCityDistrict', district.code);
  }
}

function applyFilters() {
  emit('apply', {
    ...props.query,
    experienceRequirement: draftQuery.value.experienceRequirement,
    educationRequirement: draftQuery.value.educationRequirement,
  });
  activePanel.value = null;
}

function cancelFilters() {
  draftQuery.value = { ...props.query };
  activePanel.value = null;
}

function resetFilters() {
  emit('apply', {
    ...props.query,
    experienceRequirement: undefined,
    educationRequirement: undefined,
  });
  activePanel.value = null;
}

function clearAll() {
  emit('clearAllQuery');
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

function openSearchPage() {
  uni.navigateTo({ url: '/pages/jobs/search' });
}

function selectLatest() {
  emit('apply', { ...props.query, sort: 'latest' });
  activePanel.value = null;
}

function selectNearby() {
  if (!props.nearbyAvailable) {
    uni.navigateTo({ url: '/pages/profile/address' });
    return;
  }

  emit('apply', { ...props.query, sort: 'nearby' });
  activePanel.value = null;
}

function selectRecommended() {
  emit('apply', { ...props.query, sort: 'recommended' });
  activePanel.value = null;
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
        <view v-else-if="expectationState === 'empty' || !expectations.length" class="job-home-filters__expectation-state">请先添加职位期望</view>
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
      <button class="job-home-filters__icon-button" aria-label="搜索职位" @tap="openSearchPage">
        <view class="job-home-filters__search-icon" aria-hidden="true" />
      </button>
    </view>

    <view class="job-home-filters__sort-row">
      <view class="job-home-filters__sort-tabs" role="tablist" aria-label="职位排序">
        <text class="job-home-filters__sort-tab" :class="{ 'is-active': query.sort === 'recommended' }" role="tab" :aria-selected="query.sort === 'recommended'" @tap="selectRecommended">推荐</text>
        <text
          class="job-home-filters__sort-tab"
          :class="{ 'is-active': query.sort === 'nearby', 'is-disabled': !nearbyAvailable }"
          role="tab"
          :aria-selected="query.sort === 'nearby'"
          :aria-disabled="!nearbyAvailable"
          @tap="selectNearby"
        >附近</text>
        <text class="job-home-filters__sort-tab is-latest" :class="{ 'is-active': query.sort === 'latest' }" role="tab" :aria-selected="query.sort === 'latest'" @tap="selectLatest">最新</text>
      </view>
      <view class="job-home-filters__sort-actions">
        <button class="job-home-filters__city-chip" aria-label="选择工作城市" :aria-expanded="activePanel === 'city'" @tap="openCityPanel">
          {{ draftQuery.city || '城市' }}
          <text class="job-home-filters__chip-caret" aria-hidden="true" />
        </button>
        <button class="job-home-filters__filter-chip" aria-label="打开职位筛选" :aria-expanded="activePanel === 'filters'" @tap="openFilterPanel">
          筛选
          <text class="job-home-filters__chip-caret" aria-hidden="true" />
        </button>
      </view>
    </view>

    <view v-if="activePanel === 'city'" class="job-home-filters__panel" role="group" aria-label="工作城市">
      <view v-if="cityPanelState === 'loading'" class="job-home-filters__city-state" role="status">正在加载行政区</view>
      <view v-else-if="cityPanelState === 'error'" class="job-home-filters__city-state is-error" role="alert">
        <text>{{ cityPanelError || '行政区加载失败' }}</text>
        <button class="job-home-filters__city-retry" aria-label="重试加载行政区" @tap="emit('retryCityPanel')">重试</button>
      </view>
      <view v-else-if="cityPanelState === 'empty'" class="job-home-filters__city-state" role="status">
        <text>暂无可用下级行政区</text>
        <button class="job-home-filters__city-retry" aria-label="取消城市选择" @tap="cancelCity">关闭</button>
      </view>
      <template v-else>
        <picker class="job-home-filters__picker" :range="provinceNames" aria-label="省" @change="selectProvince">
          <text>{{ cityDraft.province?.name || '选择省' }}</text>
        </picker>
        <picker
          class="job-home-filters__picker"
          :range="cityNames"
          :disabled="!cityDraft.province || !cityNames.length"
          aria-label="市"
          @change="selectCity"
        >
          <text>{{ cityDraft.city?.name || (cityDraft.province ? '选择市' : '请先选择省') }}</text>
        </picker>
        <picker
          class="job-home-filters__picker"
          :range="districtNames"
          :disabled="!cityDraft.city || !districtNames.length"
          aria-label="区县"
          @change="selectDistrict"
        >
          <text>{{ cityDraft.district?.name || (cityDraft.city ? '选择区县（可选）' : '请先选择市') }}</text>
        </picker>
        <view class="job-home-filters__city-actions">
          <button class="job-home-filters__cancel" aria-label="取消城市选择" @tap="cancelCity">取消</button>
          <button class="job-home-filters__clear" aria-label="清空工作城市" @tap="clearCity">清空</button>
          <button class="job-home-filters__apply" :disabled="!cityDraft.city" aria-label="应用工作城市" @tap="applyCity">应用城市</button>
        </view>
      </template>
    </view>

    <view v-if="activePanel === 'filters'" class="job-home-filters__panel" role="group" aria-label="职位筛选条件">
      <picker class="job-home-filters__picker" :range="experienceOptions" aria-label="经验要求" @change="selectExperience">
        <text>{{ draftQuery.experienceRequirement || '经验不限' }}</text>
      </picker>
      <picker class="job-home-filters__picker" :range="educationOptions" aria-label="学历要求" @change="selectEducation">
        <text>{{ draftQuery.educationRequirement || '学历不限' }}</text>
      </picker>
      <view class="job-home-filters__unsupported-filters" role="note">
        <text>以下条件等待职位 API 契约：</text>
        <text class="job-home-filters__unsupported-item">薪资</text>
        <text class="job-home-filters__unsupported-item">企业性质</text>
        <text class="job-home-filters__unsupported-item">公司规模</text>
        <text class="job-home-filters__unsupported-item">所处行业</text>
      </view>
      <view class="job-home-filters__filter-actions">
        <button class="job-home-filters__cancel" aria-label="取消职位筛选" @tap="cancelFilters">取消</button>
        <button class="job-home-filters__clear" aria-label="重置职位筛选" @tap="resetFilters">重置</button>
        <button class="job-home-filters__clear" aria-label="清空全部职位条件" @tap="clearAll">清空全部</button>
        <button class="job-home-filters__apply" aria-label="应用职位筛选条件" @tap="applyFilters">应用筛选</button>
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
  flex: 0 0 auto;
  border-radius: 0;
  background: transparent;
  padding: 0 8rpx 8rpx;
}

.job-home-filters__expectation-tab.is-active {
  border-bottom: 4rpx solid var(--ny-color-title);
  color: var(--ny-color-title);
  font-weight: 700;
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
  border-top: 1rpx solid rgba(229, 231, 235, 0.68);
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
  display: block;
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
  min-height: 56rpx;
  background: var(--ny-color-filter-bg);
  color: var(--ny-color-title);
  font-size: var(--ny-font-tag-size);
  line-height: var(--ny-font-tag-line);
  padding: 0 18rpx;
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
