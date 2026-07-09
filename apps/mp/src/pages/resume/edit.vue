<script setup lang="ts">
import { computed, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import BottomActionBar from '@/components/BottomActionBar.vue';
import RuntimeState from '@/components/RuntimeState.vue';
import { loadCurrentResume } from '@/adapters/resume-adapter';
import type { ResumeCenterViewModel } from '@/types/models';
import {
  createResumeBasicRows,
  createResumeSectionRows,
  getResumeAdvantageText,
  getResumeEditPageTitle,
  getResumeEditPendingToast,
  getResumeEditSavePendingToast,
  normalizeResumeEditAction,
  normalizeResumeEditSection,
  type ResumeEditAction,
  type ResumeEditSection
} from './edit-view';

const section = ref<ResumeEditSection>('basic');
const action = ref<ResumeEditAction>('edit');
const resume = ref<ResumeCenterViewModel | undefined>();
const loading = ref(false);
const saving = ref(false);

const pageTitle = computed(() => getResumeEditPageTitle(section.value, action.value));
const basicRows = computed(() => createResumeBasicRows(resume.value));
const advantageText = computed(() => getResumeAdvantageText(resume.value));
const sectionRows = computed(() => createResumeSectionRows(section.value, resume.value));
const completionText = computed(() => {
  const score = resume.value?.completion?.score ?? 0;
  const missing = resume.value?.completion?.missingItems?.[0];
  return missing ? `当前完成度 ${score}%，先补 ${missing} 会更顺手。` : `当前完成度 ${score}%，继续补齐分段内容。`;
});

async function loadResume() {
  loading.value = true;
  resume.value = await loadCurrentResume();
  loading.value = false;
}

onLoad((query) => {
  section.value = normalizeResumeEditSection(query?.section);
  action.value = normalizeResumeEditAction(query?.action);
  uni.setNavigationBarTitle({ title: pageTitle.value });
  void loadResume();
});

function showPendingToast(label: string) {
  uni.showToast({ title: getResumeEditPendingToast(label), icon: 'none' });
}

function handleSave() {
  if (saving.value) {
    return;
  }

  saving.value = true;
  uni.showToast({ title: getResumeEditSavePendingToast(), icon: 'none' });
  setTimeout(() => {
    saving.value = false;
    uni.navigateBack();
  }, 600);
}
</script>

<template>
  <view class="ny-page resume-edit-page">
    <RuntimeState v-if="loading" :copy="{ state: 'loading', title: '正在加载简历信息', description: '正在读取你的简历完成度和分段内容。' }" />

    <template v-if="section === 'basic'">
      <view class="resume-edit-page__card">
        <text class="resume-edit-page__title">资料完成度</text>
        <text class="resume-edit-page__summary">{{ completionText }}</text>
      </view>

      <view class="resume-edit-page__list">
        <view v-for="row in basicRows" :key="row.id" class="resume-edit-page__row" @tap="showPendingToast(row.label)">
          <text class="resume-edit-page__label">{{ row.label }}</text>
          <view class="resume-edit-page__value-wrap">
            <view v-if="row.type === 'avatar'" class="resume-edit-page__avatar">{{ row.value }}</view>
            <text v-else class="resume-edit-page__value">{{ row.value }}</text>
            <text class="resume-edit-page__chevron">›</text>
          </view>
          <text v-if="row.helper" class="resume-edit-page__helper">ⓘ {{ row.helper }}</text>
          <text v-if="row.hint" class="resume-edit-page__hint">{{ row.hint }}</text>
        </view>
      </view>
    </template>

    <template v-else-if="section === 'advantage'">
      <view class="resume-edit-page__card">
        <text class="resume-edit-page__label">个人优势</text>
        <textarea class="resume-edit-page__textarea" :value="advantageText" placeholder="请输入个人优势" auto-height />
        <text class="resume-edit-page__hint">先写最能代表你的 2 到 3 句话，后面还能继续补。</text>
      </view>
    </template>

    <template v-else>
      <view class="resume-edit-page__card">
        <text class="resume-edit-page__title">{{ pageTitle }}</text>
        <text class="resume-edit-page__summary">先把这一段补完整，再去看下一段会更顺。</text>
      </view>

      <view class="resume-edit-page__list">
        <view
          v-for="row in sectionRows"
          :key="row.id"
          class="resume-edit-page__row"
          @tap="showPendingToast(row.label)"
        >
          <text class="resume-edit-page__label">{{ row.label }}</text>
          <view class="resume-edit-page__value-wrap">
            <text class="resume-edit-page__value resume-edit-page__value--placeholder">{{ row.value }}</text>
            <text class="resume-edit-page__chevron">›</text>
          </view>
          <text v-if="row.hint" class="resume-edit-page__hint">{{ row.hint }}</text>
        </view>
      </view>
    </template>

    <BottomActionBar v-if="section !== 'basic'" aria-label="简历编辑操作" primary-text="保存并返回" :primary-disabled="saving" @primary="handleSave" />
  </view>
</template>

<style scoped lang="scss">
.resume-edit-page {
  display: flex;
  flex-direction: column;
  gap: var(--ny-space-3);
  padding: 0 var(--ny-page-padding-x) calc(144rpx + env(safe-area-inset-bottom));
}

.resume-edit-page__list,
.resume-edit-page__card {
  border-radius: var(--ny-radius-card);
  background: var(--ny-color-card-bg);
  padding: 0 32rpx;
}

.resume-edit-page__card {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  padding-top: 32rpx;
  padding-bottom: 32rpx;
}

.resume-edit-page__title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-section-size);
  font-weight: 800;
  line-height: var(--ny-font-section-line);
}

.resume-edit-page__summary {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-secondary-size);
  line-height: var(--ny-font-secondary-line);
}

.resume-edit-page__row {
  display: flex;
  min-height: 142rpx;
  flex-direction: column;
  justify-content: center;
  gap: 12rpx;
  border-bottom: 1rpx solid var(--ny-color-border);
  padding: 24rpx 0;
}

.resume-edit-page__row:last-child {
  border-bottom: 0;
}

.resume-edit-page__label {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-secondary-size);
  line-height: var(--ny-font-secondary-line);
}

.resume-edit-page__loading {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-secondary-size);
  line-height: var(--ny-font-secondary-line);
}

.resume-edit-page__value-wrap {
  display: flex;
  min-width: 0;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
}

.resume-edit-page__value {
  min-width: 0;
  flex: 1;
  color: var(--ny-color-title);
  font-size: var(--ny-font-section-size);
  font-weight: 500;
  line-height: var(--ny-font-section-line);
}

.resume-edit-page__value--placeholder {
  color: var(--ny-color-text-disabled);
}

.resume-edit-page__chevron {
  flex-shrink: 0;
  color: var(--ny-color-text-light);
  font-size: 48rpx;
  line-height: 56rpx;
}

.resume-edit-page__helper {
  color: var(--ny-color-text-light);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.resume-edit-page__hint {
  color: var(--ny-color-text-muted);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.resume-edit-page__avatar {
  display: flex;
  width: 96rpx;
  height: 96rpx;
  align-items: center;
  justify-content: center;
  border-radius: var(--ny-radius-pill);
  background: var(--ny-color-primary-light);
  color: var(--ny-color-primary);
  font-size: 34rpx;
  font-weight: 900;
  line-height: 40rpx;
}

.resume-edit-page__textarea {
  min-height: 260rpx;
  border-radius: var(--ny-radius-control);
  background: var(--ny-color-filter-bg);
  color: var(--ny-color-text-primary);
  font-size: var(--ny-font-body-size);
  line-height: var(--ny-font-body-line);
  padding: 24rpx;
}

</style>
