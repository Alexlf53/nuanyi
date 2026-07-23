<script setup lang="ts">
import { computed, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import {
  companySizeOptions,
  publicJobCompanyNatureOptions,
  publicJobDisabilityLevelOptions,
  publicJobSalaryRangeOptions,
  resumeEducationOptions,
  resumeWorkYearsOptions,
} from '@nuanyi/shared-kernel';
import { useLargeText } from '@/composables/useLargeText';
import { parseJobFilterRouteQuery } from './job-filter-route-query';

type SupportedCategory = 'experience' | 'education' | 'salaryRange' | 'companyNature' | 'companySize' | 'disabilityType' | 'disabilityLevel';
type CategoryKey = SupportedCategory;
type Category = { key: CategoryKey; label: string; options: readonly string[]; supported: boolean };

const { largeTextEnabled } = useLargeText();
const allOption = '全部';
const disabilityTypeOptions = ['视力残疾', '听力残疾', '言语残疾', '肢体残疾', '智力残疾', '精神残疾', '多重残疾'] as const;
const categories: readonly Category[] = [
  { key: 'salaryRange', label: '薪资待遇', options: [allOption, ...publicJobSalaryRangeOptions], supported: true },
  { key: 'experience', label: '经验要求', options: [allOption, ...resumeWorkYearsOptions], supported: true },
  { key: 'education', label: '学历要求', options: [allOption, ...resumeEducationOptions], supported: true },
  { key: 'companyNature', label: '公司性质', options: [allOption, ...publicJobCompanyNatureOptions], supported: true },
  { key: 'companySize', label: '公司规模', options: [allOption, ...companySizeOptions], supported: true },
  { key: 'disabilityType', label: '残障类别', options: [allOption, ...disabilityTypeOptions], supported: true },
  { key: 'disabilityLevel', label: '残障等级', options: [allOption, ...publicJobDisabilityLevelOptions], supported: true },
];

const activeCategory = ref<CategoryKey>('salaryRange');
const experienceRequirement = ref<string>();
const educationRequirement = ref<string>();
const salaryRange = ref<string>();
const companyNature = ref<string>();
const companySize = ref<string>();
const disabilityType = ref<string>();
const disabilityLevel = ref<string>();
const activeCategoryConfig = computed(() => categories.find((item) => item.key === activeCategory.value) ?? categories[0]);

onLoad((query) => {
  const value = parseJobFilterRouteQuery(query?.query);
  experienceRequirement.value = value.experienceRequirement;
  educationRequirement.value = value.educationRequirement;
  salaryRange.value = value.salaryRange;
  companyNature.value = value.companyNature;
  companySize.value = value.companySize;
  disabilityType.value = value.disabilityType;
  disabilityLevel.value = value.disabilityLevel;
});

function selectedValue(key: CategoryKey) {
  if (key === 'experience') return experienceRequirement.value ?? allOption;
  if (key === 'education') return educationRequirement.value ?? allOption;
  if (key === 'salaryRange') return salaryRange.value ?? allOption;
  if (key === 'companyNature') return companyNature.value ?? allOption;
  if (key === 'companySize') return companySize.value ?? allOption;
  if (key === 'disabilityType') return disabilityType.value ?? allOption;
  if (key === 'disabilityLevel') return disabilityLevel.value ?? allOption;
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
  if (category.key === 'salaryRange') salaryRange.value = value;
  if (category.key === 'companyNature') companyNature.value = value;
  if (category.key === 'companySize') companySize.value = value;
  if (category.key === 'disabilityType') disabilityType.value = value;
  if (category.key === 'disabilityLevel') disabilityLevel.value = value;
}

function applyFilters() {
  uni.$emit('jobs-filter-selection-applied', {
    experienceRequirement: experienceRequirement.value,
    educationRequirement: educationRequirement.value,
    salaryRange: salaryRange.value,
    companyNature: companyNature.value,
    companySize: companySize.value,
    disabilityType: disabilityType.value,
    disabilityLevel: disabilityLevel.value,
  });
  uni.navigateBack();
}

function clearAll() {
  experienceRequirement.value = undefined;
  educationRequirement.value = undefined;
  salaryRange.value = undefined;
  companyNature.value = undefined;
  companySize.value = undefined;
  disabilityType.value = undefined;
  disabilityLevel.value = undefined;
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
            :aria-label="`${category.label}${selectedValue(category.key) !== allOption ? '，已选择' : ''}`"
            @tap="selectCategory(category.key)"
          >
            <text>{{ category.label }}</text>
            <text v-if="selectedValue(category.key) !== allOption" class="jobs-filters-page__category-mark" aria-hidden="true" />
          </button>
        </scroll-view>

        <scroll-view class="jobs-filters-page__options" scroll-y>
          <view v-if="!activeCategoryConfig.supported" class="jobs-filters-page__disabled-state" role="status">暂不可用</view>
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

    </view>

    <view class="jobs-filters-page__actions" aria-label="职位筛选操作">
      <button class="jobs-filters-page__secondary" aria-label="清空全部职位条件" @tap="clearAll">清空</button>
      <button class="jobs-filters-page__primary" aria-label="确认职位筛选条件" @tap="applyFilters">确认</button>
    </view>
  </view>
</template>

<style scoped lang="scss">
.jobs-filters-page { display: flex; height: 100vh; flex-direction: column; background: var(--ny-color-page-bg); padding-bottom: 0 !important; }
.jobs-filters-page__body { display: flex; min-height: 0; flex: 1; flex-direction: column; padding: 24rpx var(--ny-page-padding-x) 0; }
.jobs-filters-page__columns { display: flex; min-height: 0; flex: 1; overflow: hidden; border: 1rpx solid var(--ny-color-border); border-radius: var(--ny-radius-card); background: var(--ny-color-card-bg); }
.jobs-filters-page__categories { width: 30%; min-width: 220rpx; background: var(--ny-color-filter-bg); }
.jobs-filters-page__options { min-width: 0; flex: 1; padding: 0 24rpx 48rpx; }
.jobs-filters-page__category { display: flex; width: 100%; min-height: 92rpx; align-items: center; justify-content: space-between; border: 0; border-radius: 0; background: transparent; color: var(--ny-color-text-secondary); padding: 0 20rpx; font-size: var(--ny-font-body-size); line-height: var(--ny-font-body-line); text-align: left; }
.jobs-filters-page__category::after, .jobs-filters-page__option::after { border: 0; }
.jobs-filters-page__category.is-active { background: var(--ny-color-card-bg); color: var(--ny-color-title); font-weight: 800; }
.jobs-filters-page__category-mark { width: 12rpx; height: 12rpx; flex: 0 0 12rpx; border-radius: 999rpx; background: var(--ny-color-primary); }
.jobs-filters-page__disabled-state { padding-top: 24rpx; color: var(--ny-color-text-secondary); font-size: var(--ny-font-assist-size); line-height: var(--ny-font-assist-line); }
.jobs-filters-page__option { display: flex; width: 100%; min-height: 88rpx; align-items: center; justify-content: space-between; border: 0; border-bottom: 1rpx solid var(--ny-color-border); border-radius: 0; background: transparent; color: var(--ny-color-title); padding: 0; font-size: var(--ny-font-body-size); line-height: var(--ny-font-body-line); text-align: left; }
.jobs-filters-page__option[disabled] { color: var(--ny-color-text-secondary); opacity: 0.7; }
.jobs-filters-page__option.is-selected { color: var(--ny-color-primary); font-weight: 800; }
.jobs-filters-page__check { font-size: 34rpx; font-weight: 800; }
.jobs-filters-page__actions { position: fixed; z-index: 20; right: 0; bottom: 0; left: 0; display: flex; align-items: center; justify-content: stretch; gap: 18rpx; min-height: 116rpx; background: var(--ny-color-card-bg); box-shadow: 0 -6rpx 18rpx rgba(15, 23, 42, 0.06); padding: 12rpx var(--ny-page-padding-x) calc(12rpx + env(safe-area-inset-bottom)); }
.jobs-filters-page__secondary, .jobs-filters-page__primary { display: inline-flex; align-items: center; justify-content: center; min-width: 220rpx; min-height: 72rpx; border: 0; border-radius: var(--ny-radius-control); padding: 0 28rpx; font-size: var(--ny-font-secondary-size); font-weight: 800; line-height: var(--ny-font-secondary-line); }
.jobs-filters-page__secondary { background: #f1f2f3; color: #8a8f98; }
.jobs-filters-page__secondary { flex: 0 0 30%; }
.jobs-filters-page__primary { flex: 1; background: var(--ny-color-primary); color: #fff; }
:global(.ny-large-text.jobs-filters-page) .jobs-filters-page__category, :global(.ny-large-text.jobs-filters-page) .jobs-filters-page__option { min-height: 104rpx; font-size: 32rpx; line-height: 48rpx; }
:global(.ny-large-text.jobs-filters-page) .jobs-filters-page__secondary,
:global(.ny-large-text.jobs-filters-page) .jobs-filters-page__primary { min-height: 88rpx; font-size: 32rpx; line-height: 48rpx; }
</style>
