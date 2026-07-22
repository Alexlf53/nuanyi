<script setup lang="ts">
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { resumeEducationOptions, resumeWorkYearsOptions } from '@nuanyi/shared-kernel';
import { useLargeText } from '@/composables/useLargeText';

const { largeTextEnabled } = useLargeText();
const experienceOptions = resumeWorkYearsOptions;
const educationOptions = resumeEducationOptions;
const experienceRequirement = ref<string>();
const educationRequirement = ref<string>();

onLoad((query) => {
  if (typeof query?.query !== 'string') return;
  const value = JSON.parse(decodeURIComponent(query.query)) as { experienceRequirement?: string; educationRequirement?: string };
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
    <view class="jobs-filters-page__header">
      <button class="jobs-filters-page__back" aria-label="返回职位首页" @tap="goBack">‹</button>
      <text class="jobs-filters-page__title">高级筛选</text>
    </view>
    <view class="jobs-filters-page__body">
      <picker class="jobs-filters-page__picker" :range="experienceOptions" aria-label="经验要求" @change="selectExperience">
        <text>{{ experienceRequirement || '经验不限' }}</text>
      </picker>
      <picker class="jobs-filters-page__picker" :range="educationOptions" aria-label="学历要求" @change="selectEducation">
        <text>{{ educationRequirement || '学历不限' }}</text>
      </picker>
      <view class="jobs-filters-page__unsupported" role="note">
        <text>以下条件等待职位 API 契约：</text>
        <text>薪资</text><text>企业性质</text><text>公司规模</text><text>所处行业</text>
      </view>
      <view class="jobs-filters-page__actions">
        <button class="jobs-filters-page__secondary" aria-label="取消职位筛选" @tap="goBack">取消</button>
        <button class="jobs-filters-page__secondary" aria-label="重置职位筛选" @tap="resetFilters">重置</button>
        <button class="jobs-filters-page__secondary" aria-label="清空全部职位条件" @tap="clearAll">清空全部</button>
        <button class="jobs-filters-page__primary" aria-label="应用职位筛选条件" @tap="applyFilters">应用筛选</button>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.jobs-filters-page { min-height: 100vh; background: var(--ny-color-page-bg); }
.jobs-filters-page__header { display: flex; align-items: center; gap: 18rpx; padding: 22rpx var(--ny-page-padding-x) 14rpx; background: var(--ny-color-card-bg); }
.jobs-filters-page__back { width: 72rpx; min-height: 72rpx; border: 0; background: transparent; color: var(--ny-color-title); font-size: 48rpx; padding: 0; }
.jobs-filters-page__title { color: var(--ny-color-title); font-size: var(--ny-font-title-size); font-weight: 800; line-height: var(--ny-font-title-line); }
.jobs-filters-page__body { display: flex; flex-direction: column; gap: 18rpx; padding: 24rpx var(--ny-page-padding-x); }
.jobs-filters-page__picker { display: flex; height: 84rpx; align-items: center; border: 1rpx solid var(--ny-color-border); border-radius: var(--ny-radius-control); background: var(--ny-color-card-bg); color: var(--ny-color-title); padding: 0 22rpx; font-size: var(--ny-font-body-size); line-height: var(--ny-font-body-line); }
.jobs-filters-page__unsupported { display: flex; flex-wrap: wrap; gap: 12rpx; color: var(--ny-color-text-secondary); font-size: var(--ny-font-assist-size); line-height: var(--ny-font-assist-line); }
.jobs-filters-page__unsupported text:not(:first-child) { border-radius: var(--ny-radius-control); background: var(--ny-color-filter-bg); padding: 6rpx 12rpx; }
.jobs-filters-page__actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 14rpx; margin-top: 10rpx; }
.jobs-filters-page__secondary, .jobs-filters-page__primary { min-height: 68rpx; border: 0; border-radius: var(--ny-radius-control); padding: 0 22rpx; font-size: var(--ny-font-assist-size); font-weight: 700; line-height: var(--ny-font-assist-line); }
.jobs-filters-page__secondary { background: var(--ny-color-filter-bg); color: var(--ny-color-primary); }
.jobs-filters-page__primary { background: var(--ny-color-primary); color: #fff; }
:global(.ny-large-text.jobs-filters-page) .jobs-filters-page__title { font-size: 40rpx; line-height: 56rpx; }
:global(.ny-large-text.jobs-filters-page) .jobs-filters-page__picker { height: 96rpx; font-size: 32rpx; line-height: 48rpx; }
</style>
