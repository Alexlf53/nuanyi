<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import { onLoad, onShow } from '@dcloudio/uni-app';
import RuntimeState from '@/components/RuntimeState.vue';
import { listMiniappCompanyIndustries } from '@/adapters/miniapp-company-industry-api';
import {
  createJobExpectationPageViewModel,
  loadJobExpectations,
  listStoredJobExpectations,
  removeStoredJobExpectation,
  saveStoredJobExpectation,
  type JobExpectationFormValues
} from '@/adapters/job-expectation-store';
import { jobExpectationSalaryOptions } from '@/adapters/job-expectation-mapper';
import { useLargeText } from '@/composables/useLargeText';
import type { RuntimeStateCopy } from '@/types/models';

const editingId = ref<string | undefined>();
const editorMode = ref<'list' | 'add' | 'edit'>('list');
const viewModel = ref(createJobExpectationPageViewModel());
const formFields = ref(viewModel.value.formFields.map((field) => ({ ...field })));
const runtimeCopy = ref<RuntimeStateCopy | undefined>({
  state: 'loading',
  title: '正在加载求职期望',
  description: '正在同步你当前的求职期望，请稍候。'
});
const operationError = ref<string>();
const industryState = ref<'idle' | 'loading' | 'ready' | 'error'>('idle');
const industryError = ref<string>();
const industryOptions = ref<Array<{ value: string; label: string }>>([]);
const industryNotice = ref<string>();
const hasLoaded = ref(false);
const { largeTextEnabled } = useLargeText();

onLoad((options) => {
  const mode = options?.mode === 'edit' && options.id ? 'edit' : options?.mode === 'add' ? 'add' : 'list';
  editorMode.value = mode;
  editingId.value = options?.id;
  void refresh();
});

onShow(() => {
  if (hasLoaded.value && editorMode.value === 'list') {
    void refresh();
  }
});

function openWorkCityPicker() {
  uni.navigateTo({ url: `/pages/jobs/city?target=expectation&city=${encodeURIComponent(formFields.value.find((field) => field.id === 'workCity')?.value ?? '')}` });
}

function handleWorkCitySelection(data: { city: string }) {
  const field = formFields.value.find((item) => item.id === 'workCity');
  if (field) field.value = data.city;
}

onLoad(() => {
  uni.$on('job-expectation-city-selection-applied', handleWorkCitySelection);
});

onBeforeUnmount(() => {
  uni.$off('job-expectation-city-selection-applied', handleWorkCitySelection);
});

async function refresh(nextEditingId?: string) {
  operationError.value = undefined;
  runtimeCopy.value = {
    state: 'loading',
    title: '正在加载求职期望',
    description: '正在同步你当前的求职期望，请稍候。'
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
      actionText: '重试'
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
    const industryField = formFields.value.find((field) => field.id === 'industry');
    if (industryField?.value && !industryOptions.value.some((item) => item.value === industryField.value)) {
      industryField.value = '';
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

const industryPickerLabels = () => ['不限', ...industryOptions.value.map((item) => item.label)];

function industryPickerIndex(value: string) {
  const index = industryOptions.value.findIndex((item) => item.value === value);
  return index < 0 ? 0 : index + 1;
}

function handleIndustryChange(event: { detail: { value: number } }) {
  const field = formFields.value.find((item) => item.id === 'industry');
  if (!field) return;
  const selectedIndex = Number(event.detail.value);
  field.value = selectedIndex === 0 ? '' : industryOptions.value[selectedIndex - 1]?.value ?? '';
  industryNotice.value = undefined;
}

const salaryPickerOptions = jobExpectationSalaryOptions;

function isSalaryField(fieldId: keyof JobExpectationFormValues) {
  return fieldId === 'salaryMin' || fieldId === 'salaryMax';
}

function salaryPickerIndex(value: string) {
  const index = salaryPickerOptions.indexOf(value);
  return index < 0 ? 0 : index;
}

function handleSalaryChange(fieldId: 'salaryMin' | 'salaryMax', event: { detail: { value: number } }) {
  const field = formFields.value.find((item) => item.id === fieldId);
  if (field) field.value = salaryPickerOptions[Number(event.detail.value)] ?? '';
}

function sync(nextEditingId?: string) {
  const selectedId = nextEditingId ?? listStoredJobExpectations().find((item) => item.isCurrent)?.id;
  editingId.value = selectedId;
  viewModel.value = createJobExpectationPageViewModel(selectedId);
  formFields.value = viewModel.value.formFields.map((field: (typeof viewModel.value.formFields)[number]) => ({ ...field }));
}

function startAdd() {
  if (listStoredJobExpectations().length >= 3) {
    uni.showToast({ title: '最多添加 3 条求职期望', icon: 'none' });
    return;
  }

  uni.navigateTo({ url: '/pages/jobs/expectations?mode=add' });
}

function prepareAdd() {
  editingId.value = undefined;
  formFields.value = viewModel.value.formFields.map((field: (typeof viewModel.value.formFields)[number]) => ({ ...field, value: '' }));
}

function startEdit(expectationId: string) {
  uni.navigateTo({ url: `/pages/jobs/expectations?mode=edit&id=${encodeURIComponent(expectationId)}` });
}

function retryRuntime() {
  void refresh(editingId.value);
}

async function submit() {
  try {
    const payload = formFields.value.reduce((result, field) => {
      result[field.id] = field.value;
      return result;
    }, {} as Record<keyof JobExpectationFormValues, string>) as JobExpectationFormValues;

    const savedExpectations = await saveStoredJobExpectation(payload, editingId.value, industryOptions.value.map((item) => item.value));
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
    operationError.value = undefined;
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
    <view v-if="operationError" class="job-expectations-page__operation-error" role="alert">
      <text>{{ operationError }}</text>
    </view>

    <view v-if="editorMode === 'list'" class="job-expectations-page__section">
      <view class="job-expectations-page__section-head">
        <text class="ny-section-title">{{ viewModel.currentSectionTitle }}</text>
        <text class="job-expectations-page__count" aria-label="已创建期望数量">{{ viewModel.countText }}</text>
      </view>
      <button v-if="!viewModel.addAction.disabled" class="job-expectations-page__add" :aria-label="viewModel.addAction.text" @tap="startAdd">
        {{ viewModel.addAction.text }}
      </button>
      <view class="job-expectations-page__expectation-list">
        <view
          v-for="item in viewModel.expectations"
          :key="item.id"
          class="job-expectations-page__expectation"
          :class="{ 'is-current': item.isCurrent }"
          role="button"
          tabindex="0"
          :aria-label="`${item.title}${item.editAction.text}`"
          @tap="startEdit(item.id)"
        >
          <view class="job-expectations-page__expectation-main">
            <text class="job-expectations-page__expectation-title">{{ item.title }}</text>
            <text class="job-expectations-page__expectation-meta">{{ item.workCity }} · {{ item.salaryRange }} · {{ item.industry }}</text>
            <text v-if="item.otherCities.length" class="job-expectations-page__expectation-extra">也考虑：{{ item.otherCities.join('、') }}</text>
          </view>
          <view class="job-expectations-page__expectation-side">
            <view class="job-expectations-page__expectation-actions">
              <view
                class="job-expectations-page__edit-arrow"
                :class="{ 'is-disabled': item.editAction.disabled }"
              >
                <text aria-hidden="true">›</text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <template v-else>
    <view class="job-expectations-page__section">
      <view class="job-expectations-page__section-head">
        <text class="ny-section-title">{{ viewModel.editorSectionTitle }}</text>
      </view>
      <view class="job-expectations-page__form">
        <label v-for="field in formFields" :key="field.id" class="job-expectations-page__field">
          <text class="job-expectations-page__label">
            {{ field.label }}<text v-if="field.required" class="job-expectations-page__required" aria-label="必填">*</text>
          </text>
          <button v-if="field.id === 'workCity'" class="job-expectations-page__city-input" :class="{ 'is-placeholder': !field.value }" :aria-label="field.label" @tap="openWorkCityPicker">
            {{ field.value || field.placeholder }}
          </button>
          <picker
            v-else-if="field.id === 'industry' && industryState === 'ready'"
            mode="selector"
            :range="industryPickerLabels()"
            :value="industryPickerIndex(field.value)"
            @change="handleIndustryChange"
          >
            <view class="job-expectations-page__city-input" :class="{ 'is-placeholder': !field.value }">{{ field.value || '不限' }}</view>
          </picker>
          <picker
            v-else-if="isSalaryField(field.id)"
            mode="selector"
            :range="salaryPickerOptions"
            :value="salaryPickerIndex(field.value)"
            @change="handleSalaryChange(field.id, $event)"
          >
            <view class="job-expectations-page__city-input" :class="{ 'is-placeholder': !field.value }">{{ field.value || field.placeholder }}</view>
          </picker>
          <view v-else-if="field.id === 'industry' && industryState === 'loading'" class="job-expectations-page__industry-state" role="status">正在加载行业选项</view>
          <view v-else-if="field.id === 'industry' && industryState === 'error'" class="job-expectations-page__industry-state is-error" role="alert">
            <text>{{ industryError }}</text>
            <button class="job-expectations-page__industry-retry" @tap="retryIndustryOptions">重试</button>
          </view>
          <input v-else v-model="field.value" class="job-expectations-page__input" :aria-label="field.label" :placeholder="field.placeholder" />
          <text v-if="field.id === 'industry' && industryNotice" class="job-expectations-page__industry-notice" role="alert">{{ industryNotice }}</text>
        </label>
      </view>
    </view>

    <view class="job-expectations-page__bottom">
      <button v-if="editorMode === 'edit'" class="job-expectations-page__delete" aria-label="删除当前期望" @tap="deleteEditingExpectation">删除</button>
      <button class="job-expectations-page__save" :class="{ 'is-disabled': viewModel.saveAction.disabled }" :aria-label="viewModel.saveAction.text" @tap="submit">
        {{ viewModel.saveAction.text }}
      </button>
    </view>
    </template>
    </template>
  </view>
</template>

<style scoped lang="scss">
.job-expectations-page {
  min-height: 100vh;
  padding: 28rpx var(--ny-page-padding-x) calc(180rpx + env(safe-area-inset-bottom));
  background: var(--ny-color-page-bg);
}

.job-expectations-page__section {
  border: 1rpx solid var(--ny-color-border);
  border-radius: var(--ny-radius-card);
  background: var(--ny-color-card-bg);
}

.job-expectations-page__operation-error {
  margin-top: 20rpx;
  border: 1rpx solid var(--ny-color-danger);
  border-radius: var(--ny-radius-card);
  background: var(--ny-color-card-bg);
  color: var(--ny-color-danger);
  font-size: 26rpx;
  line-height: 1.55;
  padding: 22rpx 26rpx;
}

.job-expectations-page__expectation-meta,
.job-expectations-page__expectation-extra {
  color: var(--ny-color-text-muted);
  font-size: 26rpx;
  line-height: 1.55;
}

.job-expectations-page__section {
  margin-top: 20rpx;
  padding: 26rpx;
}

.job-expectations-page__section-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20rpx;
  margin-bottom: 18rpx;
}

.job-expectations-page__count {
  flex-shrink: 0;
  color: var(--ny-color-text-secondary);
  font-size: 26rpx;
  font-weight: 600;
  line-height: 1.4;
}

.job-expectations-page__expectation-list,
.job-expectations-page__form {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
}

.job-expectations-page__add {
  width: 100%;
  min-height: 80rpx;
  margin-bottom: 18rpx;
  border: 1rpx solid var(--ny-color-border);
  border-radius: var(--ny-radius-control);
  background: var(--ny-color-filter-bg);
  color: var(--ny-color-text-secondary);
  font-size: 28rpx;
  font-weight: 700;
}

.job-expectations-page__expectation {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18rpx;
  padding: 22rpx;
  border: 1rpx solid var(--ny-color-border);
  border-radius: var(--ny-radius-card);
  background: #f9fafb;
}

.job-expectations-page__expectation.is-current {
  border-color: rgba(16, 167, 163, 0.42);
  background: rgba(16, 167, 163, 0.08);
}

.job-expectations-page__expectation-main {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 8rpx;
}

.job-expectations-page__expectation-title {
  color: var(--ny-color-text-strong);
  font-size: 30rpx;
  font-weight: 700;
  line-height: 1.36;
}

.job-expectations-page__required {
  border-radius: 999rpx;
  font-size: 24rpx;
  line-height: 1.35;
}

.job-expectations-page__expectation-side,
.job-expectations-page__expectation-actions {
  display: flex;
  flex-shrink: 0;
  align-items: flex-end;
  flex-direction: column;
  gap: 12rpx;
}

.job-expectations-page__edit-arrow {
  display: inline-flex;
  width: 64rpx;
  min-width: 64rpx;
  min-height: 72rpx;
  align-items: center;
  justify-content: center;
  border: 0;
  background: transparent;
  color: var(--ny-color-text-muted);
  font-size: 44rpx;
  line-height: 1;
}

.job-expectations-page__field {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.job-expectations-page__label {
  display: flex;
  align-items: center;
  gap: 12rpx;
  color: var(--ny-color-text);
  font-size: 28rpx;
  font-weight: 600;
  line-height: 1.4;
}

.job-expectations-page__required {
  padding: 4rpx 10rpx;
  font-weight: 500;
}

.job-expectations-page__required {
  margin-left: 3rpx;
  color: #dc2626;
  font-weight: 800;
}

.job-expectations-page__input {
  min-height: 88rpx;
  box-sizing: border-box;
  padding: 0 22rpx;
  border: 1rpx solid var(--ny-color-border);
  border-radius: var(--ny-radius-card);
  background: #fff;
  color: var(--ny-color-text-strong);
  font-size: 30rpx;
}

.job-expectations-page__city-input {
  display: flex;
  width: 100%;
  min-height: 88rpx;
  align-items: center;
  justify-content: flex-start;
  box-sizing: border-box;
  padding: 0 22rpx;
  border: 1rpx solid var(--ny-color-border);
  border-radius: var(--ny-radius-card);
  background: #fff;
  color: var(--ny-color-text-strong);
  font-size: 30rpx;
  line-height: 1.4;
  text-align: left;
}

.job-expectations-page__city-input.is-placeholder {
  color: var(--ny-color-text-muted);
}

.job-expectations-page__industry-state {
  display: flex;
  min-height: 88rpx;
  align-items: center;
  gap: 16rpx;
  color: var(--ny-color-text-muted);
  font-size: 28rpx;
}

.job-expectations-page__industry-state.is-error {
  color: var(--ny-color-danger);
}

.job-expectations-page__industry-retry {
  min-height: 60rpx;
  border: 0;
  border-radius: var(--ny-radius-control);
  background: var(--ny-color-filter-bg);
  color: var(--ny-color-primary);
  font-size: 26rpx;
}

.job-expectations-page__industry-notice {
  color: var(--ny-color-danger);
  font-size: 26rpx;
  line-height: 1.4;
}

.job-expectations-page__bottom {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 18rpx;
  padding: 20rpx var(--ny-page-padding-x) calc(20rpx + env(safe-area-inset-bottom));
  border-top: 1rpx solid var(--ny-color-border);
  background: rgba(255, 255, 255, 0.96);
}

.job-expectations-page__save {
  flex: 1;
  min-height: 88rpx;
  border-radius: var(--ny-radius-control);
  background: var(--ny-color-primary);
  color: #fff;
  font-size: 30rpx;
  font-weight: 700;
}

.job-expectations-page__delete {
  flex: 0 0 30%;
  min-height: 88rpx;
  border-radius: var(--ny-radius-control);
  background: #f1f2f3;
  color: #8a8f98;
  font-size: 30rpx;
  font-weight: 700;
}

.job-expectations-page__save.is-disabled {
  background: #7fcfcd;
}

.job-expectations-page__save[disabled] {
  background: #c8d1d6;
  color: #fff;
}

:global(.ny-large-text.job-expectations-page) {
  padding-bottom: calc(220rpx + env(safe-area-inset-bottom));
}

:global(.ny-large-text.job-expectations-page) .job-expectations-page__section-head,
:global(.ny-large-text.job-expectations-page) .job-expectations-page__expectation,
:global(.ny-large-text.job-expectations-page) .job-expectations-page__expectation-side {
  flex-direction: column;
  align-items: stretch;
}

:global(.ny-large-text.job-expectations-page) .job-expectations-page__city-input {
  min-height: 104rpx;
  font-size: 34rpx;
  line-height: 48rpx;
}
</style>
