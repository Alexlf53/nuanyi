<script setup lang="ts">
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { resumeEducationOptions, resumeWorkYearsOptions } from '@nuanyi/shared-kernel';
import { useLargeText } from '@/composables/useLargeText';
import { parseJobFilterRouteQuery } from './job-filter-route-query';

const { largeTextEnabled } = useLargeText();
const experienceOptions = resumeWorkYearsOptions;
const educationOptions = resumeEducationOptions;
const experienceRequirement = ref<string>();
const educationRequirement = ref<string>();

onLoad((query) => {
  const value = parseJobFilterRouteQuery(query?.query);
  experienceRequirement.value = value.experienceRequirement;
  educationRequirement.value = value.educationRequirement;
});

function selectExperience(event: { detail: { value: number } }) {
  experienceRequirement.value = experienceOptions[event.detail.value];
}

function selectEducation(event: { detail: { value: number } }) {
  educationRequirement.value = educationOptions[event.detail.value];
}

function applyFilters() {
  uni.$emit('jobs-filter-selection-applied', { experienceRequirement: experienceRequirement.value, educationRequirement: educationRequirement.value });
  uni.navigateBack();
}

function resetFilters() {
  experienceRequirement.value = undefined;
  educationRequirement.value = undefined;
}

function clearAll() {
  uni.$emit('jobs-query-clear-all');
  uni.navigateBack();
}

function goBack() {
  uni.navigateBack();
}
</script>

<template>
  <view class="ny-page jobs-filters-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <view class="jobs-filters-page__body">
      <picker class="jobs-filters-page__picker" :range="experienceOptions" aria-label="经验要求" @change="selectExperience">
        <text>{{ experienceRequirement || '经验不限' }}</text>
      </picker>
      <picker class="jobs-filters-page__picker" :range="educationOptions" aria-label="学历要求" @change="selectEducation">
        <text>{{ educationRequirement || '学历不限' }}</text>
      </picker>
      <view class="jobs-filters-page__utility-actions">
        <button class="jobs-filters-page__utility" aria-label="取消职位筛选" @tap="goBack">取消</button>
        <button class="jobs-filters-page__utility" aria-label="重置职位筛选" @tap="resetFilters">重置</button>
      </view>
      <view class="jobs-filters-page__actions">
        <button class="jobs-filters-page__secondary" aria-label="清空全部职位条件" @tap="clearAll">清空</button>
        <button class="jobs-filters-page__primary" aria-label="应用职位筛选条件" @tap="applyFilters">确认</button>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.jobs-filters-page { min-height: 100vh; background: var(--ny-color-page-bg); padding-bottom: 180rpx; }
.jobs-filters-page__body { display: flex; flex-direction: column; gap: 18rpx; padding: 24rpx var(--ny-page-padding-x); }
.jobs-filters-page__picker { display: flex; height: 84rpx; align-items: center; border: 1rpx solid var(--ny-color-border); border-radius: var(--ny-radius-control); background: var(--ny-color-card-bg); color: var(--ny-color-title); padding: 0 22rpx; font-size: var(--ny-font-body-size); line-height: var(--ny-font-body-line); }
.jobs-filters-page__utility-actions { display: flex; justify-content: flex-end; gap: 14rpx; margin-top: 10rpx; }
.jobs-filters-page__utility { border: 0; background: transparent; color: var(--ny-color-text-secondary); font-size: var(--ny-font-assist-size); line-height: var(--ny-font-assist-line); padding: 10rpx 18rpx; }
.jobs-filters-page__actions { position: fixed; z-index: 20; right: 0; bottom: 0; left: 0; display: grid; grid-template-columns: 30% 1fr; align-items: center; gap: 18rpx; min-height: 116rpx; margin-top: 10rpx; background: #ffffff; box-shadow: 0 -6rpx 18rpx rgba(15, 23, 42, 0.06); padding: 12rpx var(--ny-page-padding-x) calc(12rpx + env(safe-area-inset-bottom)); }
.jobs-filters-page__secondary, .jobs-filters-page__primary { min-height: 68rpx; border: 0; border-radius: var(--ny-radius-control); padding: 0 22rpx; font-size: var(--ny-font-assist-size); font-weight: 700; line-height: var(--ny-font-assist-line); }
.jobs-filters-page__secondary, .jobs-filters-page__primary { display: block; width: 100%; }
.jobs-filters-page__secondary { background: #f1f2f3; color: #8a8f98; }
.jobs-filters-page__primary { background: var(--ny-color-primary); color: #fff; }
:global(.ny-large-text.jobs-filters-page) .jobs-filters-page__picker { height: 96rpx; font-size: 32rpx; line-height: 48rpx; }
</style>
