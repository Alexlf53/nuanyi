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
        <view class="resume-page__progress">
          <view class="resume-page__progress-fill" :style="{ width: `${completionScore}%` }" />
        </view>

        <view class="resume-page__missing">
          <text v-if="hasMissingItems" class="resume-page__missing-title">待补充</text>
          <text v-else class="resume-page__missing-title">必填项已补齐</text>
          <view v-if="hasMissingItems" class="resume-page__missing-list">
            <text v-for="item in missingItems" :key="item" class="resume-page__missing-item">{{ item }}</text>
          </view>
        </view>
      </view>

      <view class="resume-page__section ny-card">
        <text class="ny-section-title">基础信息</text>
        <view class="resume-page__fields">
          <label class="resume-page__field">
            <text class="resume-page__label">姓名</text>
            <input v-model="form.name" class="resume-page__input" type="text" placeholder="请输入姓名" />
          </label>
          <label class="resume-page__field">
            <text class="resume-page__label">手机号</text>
            <input v-model="form.mobile" class="resume-page__input" type="number" placeholder="请输入手机号" />
          </label>
        </view>
        <view class="resume-page__facts">
          <text>最高学历：{{ resume.basicInfo.highestEducation }}</text>
          <text>工作年限：{{ resume.basicInfo.workYears }}</text>
          <text>残疾情况：{{ resume.disabilityInfo.disabilityType }} · {{ resume.disabilityInfo.disabilityLevel }}</text>
        </view>
        <button class="ny-primary-button" :disabled="saving" @tap="saveResume">{{ saving ? '保存中' : '保存基础信息' }}</button>
      </view>

      <view class="resume-page__section ny-card">
        <text class="ny-section-title">求职期望</text>
        <template v-if="resume.expectation">
          <text class="resume-page__body">{{ resume.expectation.title }} · {{ resume.expectation.cities.join('、') || '城市待补充' }}</text>
          <text class="resume-page__body">{{ resume.expectation.salaryExpectation }}</text>
        </template>
        <text v-else class="resume-page__body">求职期望待补充</text>
      </view>

      <view class="resume-page__section ny-card">
        <text class="ny-section-title">经历与附件</text>
        <view class="resume-page__facts">
          <text>教育经历：{{ resume.summary.educationCount }} 条</text>
          <text>工作经历：{{ resume.summary.workCount }} 条</text>
          <text>附件简历：{{ resume.summary.attachmentCount }} 份</text>
        </view>
        <view v-if="resume.summary.skills.length" class="resume-page__tags">
          <text v-for="skill in resume.summary.skills" :key="skill" class="resume-page__tag">{{ skill }}</text>
        </view>
      </view>
    </template>
  </view>
</template>

<style scoped lang="scss">
.resume-page {
  display: flex;
  flex-direction: column;
  gap: var(--ny-space-3);
  padding: 20rpx var(--ny-page-padding-x) var(--ny-page-padding-bottom);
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
.resume-page__facts,
.resume-page__missing-item {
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
.resume-page__label {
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
.resume-page__facts {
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
  min-height: 84rpx;
  border: 1rpx solid var(--ny-color-border);
  border-radius: var(--ny-radius-control);
  background: var(--ny-color-card-bg);
  color: var(--ny-color-text-primary);
  font-size: var(--ny-font-body-size);
  line-height: var(--ny-font-body-line);
  padding: 0 20rpx;
}

.resume-page__tag {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-tag-size);
  line-height: var(--ny-font-tag-line);
}
</style>
