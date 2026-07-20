<script setup lang="ts">
import { ref, watch } from 'vue';
import { resumeEducationOptions, resumeWorkYearsOptions } from '@nuanyi/shared-kernel';
import type { MiniappJobListQuery } from '@/adapters/miniapp-job-api';

const props = defineProps<{
  query: MiniappJobListQuery;
}>();

const emit = defineEmits<{
  apply: [query: MiniappJobListQuery];
}>();

const draftQuery = ref<MiniappJobListQuery>({ ...props.query });
const filtersOpen = ref(false);
const experienceOptions = resumeWorkYearsOptions;
const educationOptions = resumeEducationOptions;

watch(() => props.query, (query) => {
  draftQuery.value = { ...query };
}, { deep: true });

function applyQuery() {
  emit('apply', { ...draftQuery.value });
  filtersOpen.value = false;
}

function resetQuery() {
  draftQuery.value = {};
  applyQuery();
}

function selectExperience(event: { detail: { value: number } }) {
  draftQuery.value.experienceRequirement = experienceOptions[event.detail.value];
}

function selectEducation(event: { detail: { value: number } }) {
  draftQuery.value.educationRequirement = educationOptions[event.detail.value];
}
</script>

<template>
  <view class="job-home-filters">
    <view class="job-home-filters__search-row">
      <input
        v-model="draftQuery.keyword"
        class="job-home-filters__search-input"
        aria-label="搜索职位、公司或关键词"
        confirm-type="search"
        placeholder="搜索职位、公司或关键词"
        @confirm="applyQuery"
      />
      <button class="job-home-filters__search-submit" aria-label="提交职位搜索" @tap="applyQuery">搜索</button>
    </view>

    <view class="job-home-filters__actions">
      <button class="job-home-filters__filter-toggle" aria-label="打开职位筛选" :aria-expanded="filtersOpen" @tap="filtersOpen = !filtersOpen">
        城市和筛选
      </button>
      <button v-if="query.keyword || query.city || query.experienceRequirement || query.educationRequirement" class="job-home-filters__reset" aria-label="清空职位搜索条件" @tap="resetQuery">
        清空
      </button>
    </view>

    <view v-if="filtersOpen" class="job-home-filters__panel" role="group" aria-label="职位筛选条件">
      <input v-model="draftQuery.city" class="job-home-filters__field" aria-label="工作城市" placeholder="工作城市，如杭州市" />
      <picker class="job-home-filters__picker" :range="experienceOptions" aria-label="经验要求" @change="selectExperience">
        <text>{{ draftQuery.experienceRequirement || '经验不限' }}</text>
      </picker>
      <picker class="job-home-filters__picker" :range="educationOptions" aria-label="学历要求" @change="selectEducation">
        <text>{{ draftQuery.educationRequirement || '学历不限' }}</text>
      </picker>
      <button class="job-home-filters__apply" aria-label="应用职位筛选条件" @tap="applyQuery">应用筛选</button>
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

.job-home-filters__search-row,
.job-home-filters__actions {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.job-home-filters__search-input,
.job-home-filters__field,
.job-home-filters__picker {
  min-width: 0;
  border: 1rpx solid rgba(229, 231, 235, 0.84);
  background: var(--ny-color-filter-bg);
  color: var(--ny-color-title);
  font-size: var(--ny-font-secondary-size);
  line-height: var(--ny-font-secondary-line);
}

.job-home-filters__search-input {
  flex: 1;
  height: 76rpx;
  border-radius: var(--ny-radius-pill);
  padding: 0 24rpx;
}

.job-home-filters__search-submit,
.job-home-filters__filter-toggle,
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

.job-home-filters__search-submit,
.job-home-filters__apply {
  background: var(--ny-color-primary);
  color: #fff;
  padding: 0 24rpx;
}

.job-home-filters__actions {
  justify-content: space-between;
  margin-top: 16rpx;
}

.job-home-filters__filter-toggle,
.job-home-filters__reset {
  background: transparent;
  padding: 0;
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

:global(.ny-large-text.jobs-page) .job-home-filters__search-row,
:global(.ny-large-text.jobs-page) .job-home-filters__actions {
  align-items: stretch;
  flex-direction: column;
}

:global(.ny-large-text.jobs-page) .job-home-filters__search-input,
:global(.ny-large-text.jobs-page) .job-home-filters__field,
:global(.ny-large-text.jobs-page) .job-home-filters__picker {
  width: auto;
  height: 96rpx;
  font-size: 34rpx;
  line-height: 48rpx;
}

:global(.ny-large-text.jobs-page) .job-home-filters__search-submit,
:global(.ny-large-text.jobs-page) .job-home-filters__filter-toggle,
:global(.ny-large-text.jobs-page) .job-home-filters__reset,
:global(.ny-large-text.jobs-page) .job-home-filters__apply {
  min-height: 88rpx;
  font-size: 32rpx;
  line-height: 48rpx;
}

:global(.ny-large-text.jobs-page) .job-home-filters__filter-toggle,
:global(.ny-large-text.jobs-page) .job-home-filters__reset {
  text-align: left;
}

:global(.ny-large-text.jobs-page) .job-home-filters__apply {
  align-self: stretch;
}
</style>
