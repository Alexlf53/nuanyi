<script setup lang="ts">
import { ref } from 'vue';
import {
  cloneJobExpectationFormFields,
  createJobExpectationEditorViewModel,
  type JobExpectationEditAction
} from '@/adapters/job-expectation-adapter';
import { useLargeText } from '@/composables/useLargeText';

const viewModel = createJobExpectationEditorViewModel();
const formFields = ref(cloneJobExpectationFormFields(viewModel.formFields));
const { largeTextEnabled } = useLargeText();

function showUnavailableToast(action: Pick<JobExpectationEditAction, 'unavailableText'>) {
  uni.showToast({ title: action.unavailableText, icon: 'none' });
}
</script>

<template>
  <view class="ny-page job-expectations-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <view class="job-expectations-page__header">
      <text class="job-expectations-page__title">{{ viewModel.title }}</text>
      <text class="job-expectations-page__description">{{ viewModel.description }}</text>
      <text class="job-expectations-page__count">{{ viewModel.countText }}</text>
    </view>

    <view class="job-expectations-page__section">
      <view class="job-expectations-page__section-head">
        <text class="ny-section-title">{{ viewModel.currentSectionTitle }}</text>
        <text class="job-expectations-page__section-note">{{ viewModel.jobSeekingStatus.label }}：{{ viewModel.jobSeekingStatus.selected }}</text>
      </view>
      <button class="job-expectations-page__add is-disabled" @tap="showUnavailableToast(viewModel.addAction)">
        {{ viewModel.addAction.text }}
      </button>
      <view class="job-expectations-page__expectation-list">
        <view
          v-for="item in viewModel.expectations"
          :key="item.id"
          class="job-expectations-page__expectation"
          :class="{ 'is-current': item.isCurrent }"
        >
          <view class="job-expectations-page__expectation-main">
            <text class="job-expectations-page__expectation-title">{{ item.title }}</text>
            <text class="job-expectations-page__expectation-meta">{{ item.workCity }} · {{ item.salaryRange }} · {{ item.industry }}</text>
            <text v-if="item.otherCities.length" class="job-expectations-page__expectation-extra">也考虑：{{ item.otherCities.join('、') }}</text>
          </view>
          <view class="job-expectations-page__expectation-side">
            <text class="job-expectations-page__expectation-tag">{{ item.tagText }}</text>
            <view class="job-expectations-page__expectation-actions">
              <button
                class="job-expectations-page__small-action"
                :class="{ 'is-disabled': item.editAction.disabled }"
                @tap="showUnavailableToast(item.editAction)"
              >
                {{ item.editAction.text }}
              </button>
              <button
                class="job-expectations-page__small-action is-danger"
                :class="{ 'is-disabled': item.deleteAction.disabled }"
                @tap="showUnavailableToast(item.deleteAction)"
              >
                {{ item.deleteAction.text }}
              </button>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view class="job-expectations-page__section">
      <view class="job-expectations-page__section-head">
        <text class="ny-section-title">{{ viewModel.editorSectionTitle }}</text>
        <text class="job-expectations-page__section-note">{{ viewModel.modeText }}</text>
      </view>
      <view class="job-expectations-page__form">
        <label v-for="field in formFields" :key="field.id" class="job-expectations-page__field">
          <text class="job-expectations-page__label">
            {{ field.label }}
            <text v-if="field.required" class="job-expectations-page__required">必填</text>
            <text v-else class="job-expectations-page__optional">选填</text>
          </text>
          <input v-model="field.value" class="job-expectations-page__input" :placeholder="field.placeholder" />
          <text class="job-expectations-page__helper">{{ field.helperText }}</text>
        </label>
      </view>
    </view>

    <view class="job-expectations-page__section">
      <text class="ny-section-title">{{ viewModel.statusSectionTitle }}</text>
      <view class="job-expectations-page__status-list">
        <text
          v-for="item in viewModel.jobSeekingStatus.options"
          :key="item.id"
          class="job-expectations-page__status"
          :class="{ 'is-selected': item.label === viewModel.jobSeekingStatus.selected }"
        >
          {{ item.label }}
        </text>
      </view>
    </view>

    <view class="job-expectations-page__section">
      <text class="ny-section-title">{{ viewModel.salaryMode.label }}</text>
      <view class="job-expectations-page__status-list">
        <text
          v-for="item in viewModel.salaryMode.options"
          :key="item.id"
          class="job-expectations-page__status"
          :class="{ 'is-selected': item.label === viewModel.salaryMode.selected }"
        >
          {{ item.label }}
        </text>
      </view>
      <text class="job-expectations-page__helper">{{ viewModel.salaryMode.helperText }}</text>
    </view>

    <view class="job-expectations-page__section">
      <text class="ny-section-title">{{ viewModel.boundaryRulesTitle }}</text>
      <view class="job-expectations-page__rule-list">
        <view v-for="rule in viewModel.boundaryRules" :key="rule.id" class="job-expectations-page__rule">
          <text class="job-expectations-page__rule-title">{{ rule.title }}</text>
          <text class="job-expectations-page__rule-description">{{ rule.description }}</text>
        </view>
      </view>
    </view>

    <view class="job-expectations-page__notice">
      <text v-for="line in viewModel.guidance" :key="line" class="job-expectations-page__notice-line">{{ line }}</text>
    </view>

    <view class="job-expectations-page__bottom">
      <button class="job-expectations-page__save" :class="{ 'is-disabled': viewModel.saveAction.disabled }" @tap="showUnavailableToast(viewModel.saveAction)">
        {{ viewModel.saveAction.text }}
      </button>
      <text class="job-expectations-page__save-note">{{ viewModel.saveAction.unavailableText }}</text>
    </view>
  </view>
</template>

<style scoped lang="scss">
.job-expectations-page {
  min-height: 100vh;
  padding: 28rpx var(--ny-page-padding-x) calc(180rpx + env(safe-area-inset-bottom));
  background: var(--ny-color-page-bg);
}

.job-expectations-page__header,
.job-expectations-page__section,
.job-expectations-page__notice {
  border: 1rpx solid var(--ny-color-border);
  border-radius: var(--ny-radius-card);
  background: var(--ny-color-card-bg);
}

.job-expectations-page__header {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  padding: 30rpx;
}

.job-expectations-page__title {
  color: var(--ny-color-text-strong);
  font-size: 38rpx;
  font-weight: 700;
  line-height: 1.28;
}

.job-expectations-page__description,
.job-expectations-page__count,
.job-expectations-page__section-note,
.job-expectations-page__expectation-meta,
.job-expectations-page__expectation-extra,
.job-expectations-page__helper,
.job-expectations-page__rule-description,
.job-expectations-page__notice-line,
.job-expectations-page__save-note {
  color: var(--ny-color-text-muted);
  font-size: 26rpx;
  line-height: 1.55;
}

.job-expectations-page__count {
  color: var(--ny-color-primary);
  font-weight: 600;
}

.job-expectations-page__section,
.job-expectations-page__notice {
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

.job-expectations-page__section-note {
  flex: 1;
  text-align: right;
}

.job-expectations-page__expectation-list,
.job-expectations-page__form,
.job-expectations-page__status-list,
.job-expectations-page__rule-list,
.job-expectations-page__notice {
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

.job-expectations-page__expectation-tag,
.job-expectations-page__required,
.job-expectations-page__optional,
.job-expectations-page__status {
  border-radius: 999rpx;
  font-size: 24rpx;
  line-height: 1.35;
}

.job-expectations-page__expectation-tag {
  flex-shrink: 0;
  padding: 8rpx 14rpx;
  color: var(--ny-color-primary);
  background: rgba(16, 167, 163, 0.12);
}

.job-expectations-page__expectation-side,
.job-expectations-page__expectation-actions {
  display: flex;
  flex-shrink: 0;
  align-items: flex-end;
  flex-direction: column;
  gap: 12rpx;
}

.job-expectations-page__small-action {
  min-width: 112rpx;
  min-height: 64rpx;
  border: 1rpx solid var(--ny-color-border);
  border-radius: var(--ny-radius-control);
  background: #fff;
  color: var(--ny-color-primary);
  font-size: 26rpx;
  font-weight: 700;
}

.job-expectations-page__small-action.is-danger {
  color: #d83b01;
}

.job-expectations-page__small-action.is-disabled,
.job-expectations-page__add.is-disabled {
  color: var(--ny-color-text-muted);
  background: #eef1f4;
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

.job-expectations-page__required,
.job-expectations-page__optional {
  padding: 4rpx 10rpx;
  font-weight: 500;
}

.job-expectations-page__required {
  color: #8a4b00;
  background: #fff3d6;
}

.job-expectations-page__optional {
  color: var(--ny-color-text-muted);
  background: #eef1f4;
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

.job-expectations-page__status {
  display: inline-flex;
  width: fit-content;
  padding: 12rpx 18rpx;
  color: var(--ny-color-text);
  background: #eef1f4;
}

.job-expectations-page__status.is-selected {
  color: #fff;
  background: var(--ny-color-primary);
}

.job-expectations-page__rule {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
  padding: 18rpx;
  border: 1rpx solid var(--ny-color-border);
  border-radius: var(--ny-radius-control);
  background: #f9fafb;
}

.job-expectations-page__rule-title {
  color: var(--ny-color-text-strong);
  font-size: 28rpx;
  font-weight: 700;
  line-height: 1.4;
}

.job-expectations-page__bottom {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  flex-direction: column;
  gap: 10rpx;
  padding: 20rpx var(--ny-page-padding-x) calc(20rpx + env(safe-area-inset-bottom));
  border-top: 1rpx solid var(--ny-color-border);
  background: rgba(255, 255, 255, 0.96);
}

.job-expectations-page__save {
  width: 100%;
  min-height: 88rpx;
  border-radius: var(--ny-radius-control);
  background: var(--ny-color-primary);
  color: #fff;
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

.job-expectations-page__save-note {
  text-align: center;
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

:global(.ny-large-text.job-expectations-page) .job-expectations-page__section-note {
  text-align: left;
}
</style>
