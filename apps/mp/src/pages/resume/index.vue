<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import StatusBadge from '@/components/StatusBadge.vue';
import { createResumeEditForm, mapResumeEditFormToSaveRequest } from '@/adapters/miniapp-resume-api';
import { loadCurrentResume, saveCurrentResume } from '@/adapters/resume-adapter';
import { useLargeText } from '@/composables/useLargeText';
import type { ResumeCenterViewModel } from '@/types/models';

const resume = ref<ResumeCenterViewModel | undefined>();
const loading = ref(true);
const saving = ref(false);
const form = reactive(createResumeEditForm());
const { largeTextEnabled } = useLargeText();

const missingItems = computed(() => resume.value?.completion.missingItems ?? []);
const hasMissingItems = computed(() => missingItems.value.length > 0);
const completionScore = computed(() => resume.value?.completion.score ?? 0);

function syncForm() {
  Object.assign(form, createResumeEditForm(resume.value));
}

async function loadResume() {
  loading.value = true;
  resume.value = await loadCurrentResume();
  syncForm();
  loading.value = false;
}

onLoad(loadResume);

async function saveResume() {
  if (saving.value) {
    return;
  }

  saving.value = true;
  const nextResume = await saveCurrentResume(mapResumeEditFormToSaveRequest(form));
  saving.value = false;

  if (nextResume) {
    resume.value = nextResume;
    syncForm();
    uni.showToast({ title: '简历已保存', icon: 'none' });
  }
}
</script>

<template>
  <view class="ny-page resume-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <view v-if="loading" class="resume-page__empty ny-card">
      <text class="resume-page__empty-title">正在加载简历</text>
      <text class="resume-page__empty-desc">正在读取当前账号的在线简历。</text>
    </view>

    <view v-else-if="!resume" class="resume-page__empty ny-card">
      <text class="resume-page__empty-title">简历暂不可用</text>
      <text class="resume-page__empty-desc">当前网络或登录态无法读取简历，请稍后重试。</text>
      <button class="ny-primary-button" @tap="loadResume">重新加载</button>
    </view>

    <template v-else>
      <view class="resume-page__content">
        <view class="resume-page__summary ny-card">
          <view class="resume-page__summary-head">
            <view class="resume-page__identity">
              <text class="resume-page__name">{{ resume.basicInfo.name }}</text>
              <text class="resume-page__mobile">{{ resume.basicInfo.mobileMasked }}</text>
            </view>
            <StatusBadge :text="resume.disabilityInfo.disabilityAuthStatus" tone="warning" />
          </view>

          <view class="resume-page__completion-row">
            <text class="resume-page__completion-label">简历完整度</text>
            <text class="resume-page__completion-score">{{ completionScore }}%</text>
          </view>
          <view class="resume-page__progress" aria-label="简历完整度进度">
            <view class="resume-page__progress-fill" :style="{ width: `${completionScore}%` }" />
          </view>

          <view class="resume-page__missing">
            <text v-if="hasMissingItems" class="resume-page__missing-title">待补充</text>
            <text v-else class="resume-page__missing-title">必填项已补齐</text>
            <view v-if="hasMissingItems" class="resume-page__missing-list">
              <text v-for="item in missingItems" :key="item" class="resume-page__missing-item">{{ item }}</text>
            </view>
            <text v-else class="resume-page__hint">当前必填项已满足投递前置要求，保存后会同步最新基础信息。</text>
          </view>
        </view>

        <view class="resume-page__section ny-card">
          <view class="resume-page__section-head">
            <text class="ny-section-title">基础信息</text>
            <text class="resume-page__section-hint">姓名和手机号为投递前置必填项。</text>
          </view>
          <view class="resume-page__fields">
            <label class="resume-page__field">
              <text class="resume-page__label">姓名</text>
              <input v-model="form.name" class="resume-page__input" type="text" placeholder="请输入姓名" />
              <text class="resume-page__field-hint">请填写与实名认证一致的姓名。</text>
            </label>
            <label class="resume-page__field">
              <text class="resume-page__label">手机号</text>
              <input v-model="form.mobile" class="resume-page__input" type="number" placeholder="请输入手机号" />
              <text class="resume-page__field-hint">企业无法直接看到完整号码，联系信息由平台规则保护。</text>
            </label>
          </view>
          <view class="resume-page__fact-list">
            <view class="resume-page__fact-row">
              <text class="resume-page__fact-label">最高学历</text>
              <text class="resume-page__fact-value">{{ resume.basicInfo.highestEducation }}</text>
            </view>
            <view class="resume-page__fact-row">
              <text class="resume-page__fact-label">工作年限</text>
              <text class="resume-page__fact-value">{{ resume.basicInfo.workYears }}</text>
            </view>
            <view class="resume-page__fact-row">
              <text class="resume-page__fact-label">残疾情况</text>
              <text class="resume-page__fact-value">{{ resume.disabilityInfo.disabilityType }} · {{ resume.disabilityInfo.disabilityLevel }}</text>
            </view>
          </view>
        </view>

        <view class="resume-page__section ny-card">
          <view class="resume-page__section-head">
            <text class="ny-section-title">求职期望</text>
            <text class="resume-page__section-hint">投递时以 API 返回的当前简历信息为准。</text>
          </view>
          <template v-if="resume.expectation">
            <view class="resume-page__fact-list">
              <view class="resume-page__fact-row">
                <text class="resume-page__fact-label">期望职位</text>
                <text class="resume-page__fact-value">{{ resume.expectation.title }}</text>
              </view>
              <view class="resume-page__fact-row">
                <text class="resume-page__fact-label">工作城市</text>
                <text class="resume-page__fact-value">{{ resume.expectation.cities.join('、') || '城市待补充' }}</text>
              </view>
              <view class="resume-page__fact-row">
                <text class="resume-page__fact-label">期望薪资</text>
                <text class="resume-page__fact-value">{{ resume.expectation.salaryExpectation }}</text>
              </view>
            </view>
          </template>
          <text v-else class="resume-page__body">求职期望待补充</text>
        </view>

        <view class="resume-page__section ny-card">
          <view class="resume-page__section-head">
            <text class="ny-section-title">经历与附件</text>
            <text class="resume-page__section-hint">教育、工作经历和附件信息暂由简历 API 汇总展示。</text>
          </view>
          <view class="resume-page__fact-list">
            <view class="resume-page__fact-row">
              <text class="resume-page__fact-label">教育经历</text>
              <text class="resume-page__fact-value">{{ resume.summary.educationCount }} 条</text>
            </view>
            <view class="resume-page__fact-row">
              <text class="resume-page__fact-label">工作经历</text>
              <text class="resume-page__fact-value">{{ resume.summary.workCount }} 条</text>
            </view>
            <view class="resume-page__fact-row">
              <text class="resume-page__fact-label">附件简历</text>
              <text class="resume-page__fact-value">{{ resume.summary.attachmentCount }} 份</text>
            </view>
          </view>
          <view v-if="resume.summary.skills.length" class="resume-page__tags">
            <text v-for="skill in resume.summary.skills" :key="skill" class="resume-page__tag">{{ skill }}</text>
          </view>
        </view>
      </view>

      <view class="resume-page__action-bar" aria-label="简历编辑操作">
        <button class="ny-plain-button resume-page__secondary-action" :disabled="saving" @tap="loadResume">重新加载</button>
        <button class="ny-primary-button resume-page__primary-action" :disabled="saving" @tap="saveResume">{{ saving ? '保存中' : '保存基础信息' }}</button>
      </view>
    </template>
  </view>
</template>

<style scoped lang="scss">
.resume-page {
  --resume-action-bar-space: 152rpx;

  display: flex;
  flex-direction: column;
  gap: var(--ny-space-3);
  padding: 20rpx var(--ny-page-padding-x) calc(var(--resume-action-bar-space) + env(safe-area-inset-bottom));
}

.resume-page__content {
  display: flex;
  flex-direction: column;
  gap: var(--ny-space-3);
}

.resume-page__summary,
.resume-page__section,
.resume-page__empty {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  padding: 32rpx;
}

.resume-page__empty {
  margin-top: 20rpx;
}

.resume-page__empty-title,
.resume-page__name {
  color: var(--ny-color-title);
  font-size: var(--ny-font-title-size);
  font-weight: 900;
  line-height: var(--ny-font-title-line);
}

.resume-page__empty-desc,
.resume-page__mobile,
.resume-page__body,
.resume-page__missing-item,
.resume-page__hint,
.resume-page__section-hint,
.resume-page__field-hint {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-secondary-size);
  line-height: var(--ny-font-secondary-line);
}

.resume-page__summary-head,
.resume-page__completion-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20rpx;
}

.resume-page__identity {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 6rpx;
}

.resume-page__completion-label,
.resume-page__completion-score,
.resume-page__missing-title,
.resume-page__label,
.resume-page__fact-label {
  color: var(--ny-color-title);
  font-size: var(--ny-font-body-size);
  font-weight: 800;
  line-height: var(--ny-font-body-line);
}

.resume-page__completion-score {
  color: var(--ny-color-primary);
}

.resume-page__progress {
  overflow: hidden;
  height: 18rpx;
  border-radius: var(--ny-radius-pill);
  background: var(--ny-color-filter-bg);
}

.resume-page__progress-fill {
  height: 100%;
  border-radius: var(--ny-radius-pill);
  background: var(--ny-color-primary);
}

.resume-page__missing,
.resume-page__fields,
.resume-page__fact-list,
.resume-page__section-head {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
}

.resume-page__missing-list,
.resume-page__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.resume-page__missing-item,
.resume-page__tag {
  border-radius: var(--ny-radius-control);
  background: var(--ny-color-filter-bg);
  padding: 8rpx 18rpx;
}

.resume-page__field {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.resume-page__input {
  min-height: 96rpx;
  border: 1rpx solid var(--ny-color-border);
  border-radius: var(--ny-radius-control);
  background: var(--ny-color-card-bg);
  color: var(--ny-color-text-primary);
  font-size: var(--ny-font-body-size);
  line-height: var(--ny-font-body-line);
  padding: 0 24rpx;
}

.resume-page__fact-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24rpx;
  border-top: 1rpx solid var(--ny-color-border);
  padding-top: 18rpx;
}

.resume-page__fact-row:first-child {
  border-top: 0;
  padding-top: 0;
}

.resume-page__fact-label {
  width: 168rpx;
  flex: 0 0 168rpx;
}

.resume-page__fact-value {
  min-width: 0;
  flex: 1;
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-secondary-size);
  line-height: var(--ny-font-secondary-line);
  text-align: right;
  word-break: break-all;
}

.resume-page__tag {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-tag-size);
  line-height: var(--ny-font-tag-line);
}

.resume-page__action-bar {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 40;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 20rpx;
  min-height: 88rpx;
  padding: 20rpx 32rpx calc(20rpx + env(safe-area-inset-bottom));
  border-top: 1rpx solid var(--ny-color-border-strong);
  background: #ffffff;
  box-shadow: 0 -4rpx 8rpx rgba(17, 24, 32, 0.04);
  isolation: isolate;
}

.resume-page__secondary-action,
.resume-page__primary-action {
  min-width: 0;
  min-height: 88rpx;
  margin: 0;
  border-radius: var(--ny-radius-control);
  font-size: var(--ny-font-secondary-size);
  font-weight: 800;
  line-height: 88rpx;
  text-align: center;
}

.resume-page__secondary-action {
  flex: 0 0 240rpx;
}

.resume-page__primary-action {
  flex: 1;
}

.resume-page__primary-action[disabled],
.resume-page__secondary-action[disabled] {
  opacity: 0.62;
}

.ny-large-text.resume-page {
  --resume-action-bar-space: 172rpx;

  gap: 28rpx;
  padding: 24rpx 24rpx calc(var(--resume-action-bar-space) + env(safe-area-inset-bottom));
}

.ny-large-text.resume-page .resume-page__summary,
.ny-large-text.resume-page .resume-page__section,
.ny-large-text.resume-page .resume-page__empty {
  gap: 32rpx;
  padding: 40rpx 32rpx;
}

.ny-large-text.resume-page .resume-page__summary-head,
.ny-large-text.resume-page .resume-page__completion-row,
.ny-large-text.resume-page .resume-page__fact-row {
  flex-direction: column;
}

.ny-large-text.resume-page .resume-page__fact-label {
  width: auto;
  flex: none;
}

.ny-large-text.resume-page .resume-page__fact-value {
  text-align: left;
}

.ny-large-text.resume-page .resume-page__secondary-action {
  flex-basis: 248rpx;
}

.ny-large-text.resume-page .resume-page__action-bar {
  flex-direction: row;
  gap: 20rpx;
  padding: 22rpx 32rpx calc(22rpx + env(safe-area-inset-bottom));
}

.ny-large-text.resume-page .resume-page__secondary-action,
.ny-large-text.resume-page .resume-page__primary-action {
  min-height: 96rpx;
  font-size: var(--ny-font-body-size);
  line-height: 96rpx;
}
</style>
