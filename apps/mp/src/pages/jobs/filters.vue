<script setup lang="ts">
import { computed, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { resumeEducationOptions, resumeWorkYearsOptions } from '@nuanyi/shared-kernel';
import { useLargeText } from '@/composables/useLargeText';
import { parseJobFilterRouteQuery } from './job-filter-route-query';

type SupportedCategory = 'experience' | 'education';
type CategoryKey = SupportedCategory | 'salary' | 'companyNature' | 'companySize' | 'disabilityType' | 'disabilityLevel';
type Category = { key: CategoryKey; label: string; options: readonly string[]; supported: boolean };

const { largeTextEnabled } = useLargeText();
const allOption = '全部';
const categories: readonly Category[] = [
  { key: 'salary', label: '薪资待遇', options: [allOption, '3K以下', '3-5K', '5-10K', '10-20K', '20K以上'], supported: false },
  { key: 'experience', label: '经验要求', options: [allOption, ...resumeWorkYearsOptions], supported: true },
  { key: 'education', label: '学历要求', options: [allOption, ...resumeEducationOptions], supported: true },
  { key: 'companyNature', label: '公司性质', options: [allOption, '国有', '私营', '外资', '集体', '混合所有制'], supported: false },
  { key: 'companySize', label: '公司规模', options: [allOption, '0-20人', '20-99人', '100-500人', '500人-1000人', '1000人以上'], supported: false },
  { key: 'disabilityType', label: '残障类别', options: [allOption, '视力残疾', '听力残疾', '言语残疾', '肢体残疾', '智力残疾', '精神残疾', '多重残疾'], supported: false },
  { key: 'disabilityLevel', label: '残障等级', options: [allOption, '2级及以下', '3级及以下', '4级及以下'], supported: false },
];

const activeCategory = ref<CategoryKey>('salary');
const experienceRequirement = ref<string>();
const educationRequirement = ref<string>();
const activeCategoryConfig = computed(() => categories.find((item) => item.key === activeCategory.value) ?? categories[0]);

onLoad((query) => {
  const value = parseJobFilterRouteQuery(query?.query);
  experienceRequirement.value = value.experienceRequirement;
  educationRequirement.value = value.educationRequirement;
});

function selectedValue(key: CategoryKey) {
  if (key === 'experience') return experienceRequirement.value ?? allOption;
  if (key === 'education') return educationRequirement.value ?? allOption;
  return allOption;
}

function selectCategory(key: CategoryKey) {
  activeCategory.value = key;
}

function selectOption(category: Category, option: string) {
  if (!category.supported) return;
  const value = option === allOption ? undefined : option;
  if (category.key === 'experience') experienceRequirement.value = value;
  if (category.key === 'education') educationRequirement.value = value;
}

function applyFilters() {
  uni.$emit('jobs-filter-selection-applied', {
    experienceRequirement: experienceRequirement.value,
    educationRequirement: educationRequirement.value,
  });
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
      <view class="jobs-filters-page__columns" aria-label="职位筛选条件">
        <scroll-view class="jobs-filters-page__categories" scroll-y>
          <button
            v-for="category in categories"
            :key="category.key"
            class="jobs-filters-page__category"
            :class="{ 'is-active': category.key === activeCategory }"
            :aria-label="category.label"
            @tap="selectCategory(category.key)"
          >
            <text>{{ category.label }}</text>
            <text v-if="selectedValue(category.key) !== allOption" class="jobs-filters-page__category-mark">已选</text>
          </button>
        </scroll-view>

        <scroll-view class="jobs-filters-page__options" scroll-y>
          <view class="jobs-filters-page__options-title">
            <text>{{ activeCategoryConfig.label }}</text>
            <text v-if="!activeCategoryConfig.supported" class="jobs-filters-page__disabled-label">暂不可用</text>
          </view>
          <button
            v-for="option in activeCategoryConfig.options"
            :key="option"
            class="jobs-filters-page__option"
            :class="{ 'is-selected': selectedValue(activeCategoryConfig.key) === option }"
            :disabled="!activeCategoryConfig.supported"
            :aria-label="`${activeCategoryConfig.label}${option}`"
            @tap="selectOption(activeCategoryConfig, option)"
          >
            <text>{{ option }}</text>
            <text v-if="selectedValue(activeCategoryConfig.key) === option" class="jobs-filters-page__check">✓</text>
          </button>
        </scroll-view>
      </view>

      <view class="jobs-filters-page__utility-actions">
        <button class="jobs-filters-page__utility" aria-label="取消职位筛选" @tap="goBack">取消</button>
        <button class="jobs-filters-page__utility" aria-label="重置职位筛选" @tap="resetFilters">重置</button>
      </view>
    </view>

    <view class="jobs-filters-page__actions" aria-label="职位筛选操作">
      <button class="jobs-filters-page__secondary" aria-label="清空全部职位条件" @tap="clearAll">清空</button>
      <button class="jobs-filters-page__primary" aria-label="确认职位筛选条件" @tap="applyFilters">确认</button>
    </view>
  </view>
</template>

<style scoped lang="scss">
.jobs-filters-page { min-height: 100vh; background: var(--ny-color-page-bg); padding-bottom: calc(180rpx + env(safe-area-inset-bottom)); }
.jobs-filters-page__body { display: flex; min-height: calc(100vh - 180rpx); flex-direction: column; padding: 24rpx var(--ny-page-padding-x) 0; }
.jobs-filters-page__columns { display: flex; min-height: 0; flex: 1; overflow: hidden; border: 1rpx solid var(--ny-color-border); border-radius: var(--ny-radius-card); background: var(--ny-color-card-bg); }
.jobs-filters-page__categories { width: 30%; min-width: 220rpx; background: var(--ny-color-filter-bg); }
.jobs-filters-page__options { min-width: 0; flex: 1; padding: 0 24rpx 48rpx; }
.jobs-filters-page__category { display: flex; width: 100%; min-height: 92rpx; align-items: center; justify-content: space-between; border: 0; border-radius: 0; background: transparent; color: var(--ny-color-text-secondary); padding: 0 20rpx; font-size: var(--ny-font-body-size); line-height: var(--ny-font-body-line); text-align: left; }
.jobs-filters-page__category::after, .jobs-filters-page__option::after { border: 0; }
.jobs-filters-page__category.is-active { background: var(--ny-color-card-bg); color: var(--ny-color-title); font-weight: 800; }
.jobs-filters-page__category-mark { color: var(--ny-color-primary); font-size: var(--ny-font-assist-size); }
.jobs-filters-page__options-title { display: flex; min-height: 92rpx; align-items: center; justify-content: space-between; color: var(--ny-color-title); font-size: var(--ny-font-body-size); font-weight: 800; }
.jobs-filters-page__disabled-label { color: var(--ny-color-text-secondary); font-size: var(--ny-font-assist-size); font-weight: 400; }
.jobs-filters-page__option { display: flex; width: 100%; min-height: 88rpx; align-items: center; justify-content: space-between; border: 0; border-bottom: 1rpx solid var(--ny-color-border); border-radius: 0; background: transparent; color: var(--ny-color-title); padding: 0; font-size: var(--ny-font-body-size); line-height: var(--ny-font-body-line); text-align: left; }
.jobs-filters-page__option[disabled] { color: var(--ny-color-text-secondary); opacity: 0.7; }
.jobs-filters-page__option.is-selected { color: var(--ny-color-primary); font-weight: 800; }
.jobs-filters-page__check { font-size: 34rpx; font-weight: 800; }
.jobs-filters-page__utility-actions { display: flex; justify-content: flex-end; gap: 14rpx; margin-top: 12rpx; padding-bottom: 20rpx; }
.jobs-filters-page__utility { border: 0; background: transparent; color: var(--ny-color-text-secondary); font-size: var(--ny-font-assist-size); line-height: var(--ny-font-assist-line); padding: 10rpx 18rpx; }
.jobs-filters-page__actions { position: fixed; z-index: 20; right: 0; bottom: 0; left: 0; display: grid; grid-template-columns: 30% 1fr; align-items: center; gap: 18rpx; min-height: 116rpx; background: var(--ny-color-card-bg); box-shadow: 0 -6rpx 18rpx rgba(15, 23, 42, 0.06); padding: 12rpx var(--ny-page-padding-x) calc(12rpx + env(safe-area-inset-bottom)); }
.jobs-filters-page__secondary, .jobs-filters-page__primary { display: block; width: 100%; min-height: 68rpx; border: 0; border-radius: var(--ny-radius-control); padding: 0 22rpx; font-size: var(--ny-font-assist-size); font-weight: 700; line-height: var(--ny-font-assist-line); }
.jobs-filters-page__secondary { background: #f1f2f3; color: #8a8f98; }
.jobs-filters-page__primary { background: var(--ny-color-primary); color: #fff; }
:global(.ny-large-text.jobs-filters-page) .jobs-filters-page__category, :global(.ny-large-text.jobs-filters-page) .jobs-filters-page__option { min-height: 104rpx; font-size: 32rpx; line-height: 48rpx; }
</style>
