<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import { onLoad, onShow } from '@dcloudio/uni-app';
import RuntimeState from '@/components/RuntimeState.vue';
import { listMiniappCompanyIndustries } from '@/adapters/miniapp-company-industry-api';
import {
  createJobExpectationPageViewModel,
  loadJobExpectations,
  listStoredJobExpectations,
  removeStoredJobExpectation,
  saveStoredJobExpectation,
  type JobExpectationFormValues,
} from '@/adapters/job-expectation-store';
import type { JobCatalogLeafSelection } from '@/adapters/miniapp-job-catalog-browser';
import { useLargeText } from '@/composables/useLargeText';
import type { RuntimeStateCopy } from '@/types/models';

const salaryOptions = Array.from({ length: 50 }, (_, index) => (index + 1) * 1000);
const editingId = ref<string | undefined>();
const editorMode = ref<'list' | 'add' | 'edit'>('list');
const viewModel = ref(createJobExpectationPageViewModel());
const form = ref<JobExpectationFormValues>({ ...viewModel.value.form, location: { ...viewModel.value.form.location } });
const runtimeCopy = ref<RuntimeStateCopy | undefined>({
  state: 'loading',
  title: '正在加载求职期望',
  description: '正在同步你当前的求职期望，请稍候。',
});
const operationError = ref<string>();
const industryState = ref<'idle' | 'loading' | 'ready' | 'error'>('idle');
const industryError = ref<string>();
const industryOptions = ref<Array<{ value: string; label: string }>>([]);
const industryNotice = ref<string>();
const hasLoaded = ref(false);
const { largeTextEnabled } = useLargeText();

const minSalaryOptions = computed(() => salaryOptions.filter((value) => value < form.value.salaryMax));
const maxSalaryOptions = computed(() => salaryOptions.filter((value) => value > form.value.salaryMin));
const canSave = computed(() => Boolean(
  form.value.location.provinceCode
  && form.value.location.cityCode
  && form.value.standardJobCode
  && form.value.standardJobName
  && form.value.salaryMin < form.value.salaryMax,
));
const selectedJobPath = computed(() => form.value.jobCatalogPath?.join(' - '));

onLoad((options) => {
  editorMode.value = options?.mode === 'edit' && options.id ? 'edit' : options?.mode === 'add' ? 'add' : 'list';
  editingId.value = options?.id;
  uni.$on('job-expectation-city-selection-applied', handleWorkCitySelection);
  uni.$on('job-expectation-job-catalog-leaf-selection-applied', handleJobCatalogLeafSelection);
  void refresh();
});

onShow(() => {
  if (hasLoaded.value && editorMode.value === 'list') {
    void refresh();
  }
});

onBeforeUnmount(() => {
  uni.$off('job-expectation-city-selection-applied', handleWorkCitySelection);
  uni.$off('job-expectation-job-catalog-leaf-selection-applied', handleJobCatalogLeafSelection);
});

function openWorkCityPicker() {
  const { provinceCode, cityCode, cityName } = form.value.location;
  uni.navigateTo({ url: `/subpackages/job/city?target=expectation&provinceCode=${encodeURIComponent(provinceCode)}&cityCode=${encodeURIComponent(cityCode)}&city=${encodeURIComponent(cityName)}` });
}

function openStandardJobPicker() {
  uni.navigateTo({ url: '/subpackages/job/expectation-job-picker' });
}

function handleWorkCitySelection(location: JobExpectationFormValues['location']) {
  form.value.location = location;
}

function handleJobCatalogLeafSelection(item: JobCatalogLeafSelection) {
  form.value.standardJobCode = item.id;
  form.value.standardJobName = item.name;
  form.value.jobCatalogPath = [item.level1Name, item.level2Name, item.name];
}

async function refresh(nextEditingId?: string) {
  operationError.value = undefined;
  runtimeCopy.value = {
    state: 'loading',
    title: '正在加载求职期望',
    description: '正在同步你当前的求职期望，请稍候。',
  };

  try {
    await loadJobExpectations();
    sync(nextEditingId ?? editingId.value);
    if (editorMode.value !== 'list') {
      await loadIndustryOptions();
    }
    hasLoaded.value = true;
    if (editorMode.value === 'add') {
      prepareAdd();
    }
    runtimeCopy.value = undefined;
  } catch (error) {
    runtimeCopy.value = {
      state: 'error',
      title: '求职期望暂不可用',
      description: error instanceof Error ? error.message : '当前无法读取求职期望，请稍后重试。',
      actionText: '重试',
    };
  }
}

async function loadIndustryOptions() {
  industryState.value = 'loading';
  industryError.value = undefined;
  industryNotice.value = undefined;
  try {
    industryOptions.value = await listMiniappCompanyIndustries();
    industryState.value = 'ready';
    if (form.value.industry && !industryOptions.value.some((item) => item.value === form.value.industry)) {
      form.value.industry = '';
      industryNotice.value = '历史行业已失效，请重新选择';
    }
  } catch (error) {
    industryState.value = 'error';
    industryError.value = error instanceof Error ? error.message : '行业字典加载失败，请重试。';
  }
}

function retryIndustryOptions() {
  void loadIndustryOptions();
}

function industryPickerLabels() {
  return ['不限', ...industryOptions.value.map((item) => item.label)];
}

function industryPickerIndex() {
  const index = industryOptions.value.findIndex((item) => item.value === form.value.industry);
  return index < 0 ? 0 : index + 1;
}

function handleIndustryChange(event: { detail: { value: number } }) {
  const selectedIndex = Number(event.detail.value);
  form.value.industry = selectedIndex === 0 ? '' : industryOptions.value[selectedIndex - 1]?.value ?? '';
  industryNotice.value = undefined;
}

function handleSalaryChange(field: 'salaryMin' | 'salaryMax', event: { detail: { value: number } }) {
  const options = field === 'salaryMin' ? minSalaryOptions.value : maxSalaryOptions.value;
  form.value[field] = options[Number(event.detail.value)] ?? form.value[field];
}

function sync(nextEditingId?: string) {
  const selectedId = nextEditingId ?? listStoredJobExpectations().find((item) => item.isCurrent)?.id;
  editingId.value = selectedId;
  viewModel.value = createJobExpectationPageViewModel(selectedId);
  form.value = {
    ...viewModel.value.form,
    location: { ...viewModel.value.form.location },
    jobCatalogPath: viewModel.value.form.jobCatalogPath ? [...viewModel.value.form.jobCatalogPath] : undefined,
  };
}

function startAdd() {
  if (listStoredJobExpectations().length >= 3) {
    uni.showToast({ title: '最多添加 3 条求职期望', icon: 'none' });
    return;
  }
  uni.navigateTo({ url: '/subpackages/job/expectations?mode=add' });
}

function prepareAdd() {
  editingId.value = undefined;
  form.value = {
    location: { provinceCode: '', provinceName: '', cityCode: '', cityName: '' },
    standardJobCode: '',
    standardJobName: '',
    jobCatalogPath: undefined,
    salaryMin: 5000,
    salaryMax: 8000,
    industry: '',
  };
}

function startEdit(expectationId: string) {
  uni.navigateTo({ url: `/subpackages/job/expectations?mode=edit&id=${encodeURIComponent(expectationId)}` });
}

function retryRuntime() {
  void refresh(editingId.value);
}

async function submit() {
  if (!canSave.value) {
    operationError.value = '请先选择工作城市和期望职位，并确认薪资区间。';
    return;
  }

  try {
    const savedExpectations = await saveStoredJobExpectation(form.value, editingId.value, industryOptions.value.map((item) => item.value));
    uni.$emit('jobs-expectations-updated', savedExpectations);
    operationError.value = undefined;
    uni.showToast({ title: editingId.value ? '期望已更新' : '期望已保存', icon: 'none' });
    uni.navigateBack();
  } catch (error) {
    operationError.value = error instanceof Error ? error.message : '保存失败，请稍后重试。';
  }
}

async function deleteEditingExpectation() {
  if (!editingId.value) return;
  try {
    await removeStoredJobExpectation(editingId.value);
    uni.$emit('jobs-expectations-updated', listStoredJobExpectations());
    uni.showToast({ title: '期望已删除', icon: 'none' });
    uni.navigateBack();
  } catch (error) {
    operationError.value = error instanceof Error ? error.message : '删除失败，请稍后重试。';
  }
}
</script>

<template>
  <view class="ny-page job-expectations-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <RuntimeState v-if="runtimeCopy" :copy="runtimeCopy" @action="retryRuntime" />
    <template v-else>
      <view v-if="operationError" class="job-expectations-page__operation-error" role="alert">{{ operationError }}</view>
      <view v-if="editorMode === 'list'" class="job-expectations-page__section">
        <view class="job-expectations-page__section-head">
          <text class="ny-section-title">{{ viewModel.currentSectionTitle }}</text>
          <text class="job-expectations-page__count" aria-label="已创建期望数量">{{ viewModel.countText }}</text>
        </view>
        <button v-if="!viewModel.addAction.disabled" class="job-expectations-page__add" @tap="startAdd">{{ viewModel.addAction.text }}</button>
        <view class="job-expectations-page__expectation-list">
          <view v-for="item in viewModel.expectations" :key="item.id" class="job-expectations-page__expectation" :class="{ 'is-current': item.isCurrent }" role="button" tabindex="0" :aria-label="`编辑${item.title}`" @tap="startEdit(item.id)">
            <view class="job-expectations-page__expectation-main">
              <text class="job-expectations-page__expectation-title">{{ item.title }}</text>
              <text v-if="item.jobCatalogPath" class="job-expectations-page__expectation-meta">{{ item.jobCatalogPath.join(' - ') }}</text>
              <text class="job-expectations-page__expectation-meta">{{ item.workCity }} · {{ item.salaryRange }} · {{ item.industry }}</text>
            </view>
            <text class="job-expectations-page__edit-arrow" aria-hidden="true">›</text>
          </view>
        </view>
      </view>
      <template v-else>
        <view class="job-expectations-page__section">
          <text class="ny-section-title">{{ viewModel.editorSectionTitle }}</text>
          <view class="job-expectations-page__form">
            <label class="job-expectations-page__field">
              <text class="job-expectations-page__label">工作城市<text class="job-expectations-page__required" aria-label="必填">*</text></text>
              <button class="job-expectations-page__select" :class="{ 'is-placeholder': !form.location.cityCode }" @tap="openWorkCityPicker">{{ form.location.cityCode ? `${form.location.provinceName}·${form.location.cityName}` : '请选择工作城市' }}</button>
            </label>
            <label class="job-expectations-page__field">
              <text class="job-expectations-page__label">期望职位<text class="job-expectations-page__required" aria-label="必填">*</text></text>
              <button class="job-expectations-page__select" :class="{ 'is-placeholder': !form.standardJobName }" @tap="openStandardJobPicker">{{ form.standardJobName || '搜索并选择期望职位' }}</button>
              <text v-if="selectedJobPath" class="job-expectations-page__notice">{{ selectedJobPath }}</text>
            </label>
            <view class="job-expectations-page__field">
              <text class="job-expectations-page__label">薪资要求<text class="job-expectations-page__required" aria-label="必填">*</text></text>
              <view class="job-expectations-page__salary-row">
                <picker mode="selector" :range="minSalaryOptions" :value="minSalaryOptions.indexOf(form.salaryMin)" @change="handleSalaryChange('salaryMin', $event)"><view class="job-expectations-page__select">{{ form.salaryMin }}元</view></picker>
                <text class="job-expectations-page__salary-separator">至</text>
                <picker mode="selector" :range="maxSalaryOptions" :value="maxSalaryOptions.indexOf(form.salaryMax)" @change="handleSalaryChange('salaryMax', $event)"><view class="job-expectations-page__select">{{ form.salaryMax }}元</view></picker>
              </view>
            </view>
            <label class="job-expectations-page__field">
              <text class="job-expectations-page__label">期望行业</text>
              <picker v-if="industryState === 'ready'" mode="selector" :range="industryPickerLabels()" :value="industryPickerIndex()" @change="handleIndustryChange"><view class="job-expectations-page__select" :class="{ 'is-placeholder': !form.industry }">{{ form.industry || '不限' }}</view></picker>
              <view v-else-if="industryState === 'loading'" class="job-expectations-page__state" role="status">正在加载行业选项</view>
              <view v-else-if="industryState === 'error'" class="job-expectations-page__state is-error" role="alert"><text>{{ industryError }}</text><button @tap="retryIndustryOptions">重试</button></view>
              <text v-if="industryNotice" class="job-expectations-page__notice" role="alert">{{ industryNotice }}</text>
            </label>
          </view>
        </view>
        <view class="job-expectations-page__bottom">
          <button v-if="editorMode === 'edit'" class="job-expectations-page__delete" @tap="deleteEditingExpectation">删除</button>
          <button class="job-expectations-page__save" :disabled="!canSave" @tap="submit">{{ viewModel.saveAction.text }}</button>
        </view>
      </template>
    </template>
  </view>
</template>

<style scoped lang="scss">
.job-expectations-page { min-height: 100vh; box-sizing: border-box; padding: 28rpx var(--ny-page-padding-x) calc(180rpx + env(safe-area-inset-bottom)); background: var(--ny-color-page-bg); }
.job-expectations-page__section { margin-top: 20rpx; padding: 26rpx; border: 1rpx solid var(--ny-color-border); border-radius: var(--ny-radius-card); background: var(--ny-color-card-bg); }
.job-expectations-page__operation-error { margin-top: 20rpx; padding: 22rpx 26rpx; border: 1rpx solid var(--ny-color-danger); border-radius: var(--ny-radius-card); background: #fff; color: var(--ny-color-danger); font-size: 26rpx; line-height: 1.55; }
.job-expectations-page__section-head, .job-expectations-page__expectation, .job-expectations-page__salary-row, .job-expectations-page__bottom, .job-expectations-page__state { display: flex; align-items: center; }
.job-expectations-page__section-head { justify-content: space-between; gap: 20rpx; margin-bottom: 18rpx; }
.job-expectations-page__count, .job-expectations-page__expectation-meta, .job-expectations-page__notice { color: var(--ny-color-text-muted); font-size: 26rpx; line-height: 1.5; }
.job-expectations-page__add { width: 100%; min-height: 80rpx; margin-bottom: 18rpx; border: 1rpx solid var(--ny-color-border); border-radius: var(--ny-radius-control); background: var(--ny-color-filter-bg); color: var(--ny-color-text-secondary); font-size: 28rpx; font-weight: 700; }
.job-expectations-page__expectation-list, .job-expectations-page__form { display: flex; flex-direction: column; gap: 18rpx; }
.job-expectations-page__expectation { justify-content: space-between; gap: 18rpx; padding: 22rpx; border: 1rpx solid var(--ny-color-border); border-radius: var(--ny-radius-card); background: #f9fafb; }
.job-expectations-page__expectation.is-current { border-color: rgba(16, 167, 163, .42); background: rgba(16, 167, 163, .08); }
.job-expectations-page__expectation-main { display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 8rpx; }
.job-expectations-page__expectation-title { color: var(--ny-color-text-strong); font-size: 30rpx; font-weight: 700; }
.job-expectations-page__edit-arrow { color: var(--ny-color-text-muted); font-size: 44rpx; }
.job-expectations-page__field { display: flex; flex-direction: column; gap: 12rpx; }
.job-expectations-page__label { color: var(--ny-color-text); font-size: 28rpx; font-weight: 600; line-height: 1.4; }
.job-expectations-page__required { margin-left: 3rpx; color: #dc2626; font-weight: 800; }
.job-expectations-page__select { display: flex; width: 100%; min-height: 88rpx; align-items: center; box-sizing: border-box; padding: 0 22rpx; border: 1rpx solid var(--ny-color-border); border-radius: var(--ny-radius-card); background: #fff; color: var(--ny-color-text-strong); font-size: 30rpx; line-height: 1.4; text-align: left; }
.job-expectations-page__select.is-placeholder { color: var(--ny-color-text-muted); }
.job-expectations-page__salary-row { gap: 14rpx; }
.job-expectations-page__salary-row picker { min-width: 0; flex: 1; }
.job-expectations-page__salary-separator { flex: none; color: var(--ny-color-text-muted); font-size: 28rpx; }
.job-expectations-page__state { min-height: 88rpx; justify-content: space-between; gap: 16rpx; color: var(--ny-color-text-muted); font-size: 28rpx; }
.job-expectations-page__state.is-error, .job-expectations-page__notice { color: var(--ny-color-danger); }
.job-expectations-page__state button { min-height: 60rpx; border: 0; background: var(--ny-color-filter-bg); color: var(--ny-color-primary); font-size: 26rpx; }
.job-expectations-page__bottom { position: fixed; right: 0; bottom: 0; left: 0; gap: 18rpx; min-height: 112rpx; padding: 12rpx var(--ny-page-padding-x) calc(12rpx + env(safe-area-inset-bottom)); background: #fff; box-shadow: 0 -6rpx 18rpx rgba(15, 23, 42, .06); }
.job-expectations-page__save, .job-expectations-page__delete { display: inline-flex; min-height: 76rpx; align-items: center; justify-content: center; border: 0; border-radius: var(--ny-radius-control); font-size: 28rpx; font-weight: 800; }
.job-expectations-page__save { flex: 1; background: var(--ny-color-primary); color: #fff; }
.job-expectations-page__save[disabled] { background: #b9c8c8; }
.job-expectations-page__delete { min-width: 148rpx; background: #fff1f2; color: var(--ny-color-danger); }
</style>
