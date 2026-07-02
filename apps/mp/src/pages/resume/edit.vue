<script setup lang="ts">
import { computed, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { loadCurrentResume } from '@/adapters/resume-adapter';
import type { ResumeCenterViewModel } from '@/types/models';

type ResumeEditSection = 'basic' | 'advantage' | 'work' | 'education' | 'skills';

const section = ref<ResumeEditSection>('basic');
const action = ref<'edit' | 'add'>('edit');
const resume = ref<ResumeCenterViewModel | undefined>();
const loading = ref(false);

const pageTitle = computed(() => {
  if (section.value === 'work') {
    return action.value === 'add' ? '添加工作经历' : '编辑工作经历';
  }

  if (section.value === 'education') {
    return action.value === 'add' ? '添加教育经历' : '编辑教育经历';
  }

  const titleMap: Record<ResumeEditSection, string> = {
    basic: '个人信息',
    advantage: '个人优势',
    work: '工作经历',
    education: '教育经历',
    skills: '技能'
  };

  return titleMap[section.value];
});

const profileName = computed(() => resume.value?.basicInfo.name ?? '姓名待补充');
const avatarText = computed(() => profileName.value.slice(0, 1) || '用');

const basicRows = computed(() => [
  { id: 'avatar', label: '头像', value: avatarText.value, type: 'avatar', helper: '' },
  { id: 'name', label: '姓名', value: profileName.value, helper: '' },
  { id: 'gender', label: '性别', value: resume.value?.basicInfo.genderText ?? '性别待补充', helper: '' },
  { id: 'work-years', label: '工作年限', value: resume.value?.basicInfo.workYears ?? '工作年限待补充', helper: '' },
  { id: 'phone', label: '手机号', value: resume.value?.basicInfo.mobileMasked ?? '手机号待补充', helper: '手机号只有在你主动与企业交换时，才会告知对方' },
  { id: 'wechat', label: '微信号', value: resume.value?.basicInfo.wechatMasked ?? '微信待补充', helper: '微信号只有在你主动与企业交换时，才会告知对方' },
  { id: 'age', label: '年龄', value: resume.value?.basicInfo.ageText ?? '年龄待补充', helper: '' },
  { id: 'education', label: '最高学历', value: resume.value?.basicInfo.highestEducation ?? '学历待补充', helper: '' }
]);

const advantageText = computed(() => resume.value?.personalAdvantage ?? '');

const workRows = [
  { id: 'company', label: '公司名称', value: '请输入' },
  { id: 'industry', label: '所在行业', value: '请选择' },
  { id: 'period', label: '在职时间', value: '入职时间 - 至今' },
  { id: 'title', label: '职位名称', value: '请选择' },
  { id: 'content', label: '工作内容', value: '请输入' },
  { id: 'performance', label: '工作业绩', value: '选填 请输入' },
  { id: 'department', label: '所属部门', value: '选填 请输入' }
];

const educationRows = [
  { id: 'school', label: '学校名称', value: '请输入' },
  { id: 'degree', label: '学历', value: '请选择' },
  { id: 'major', label: '专业', value: '请输入' },
  { id: 'period', label: '在校时间', value: '请选择' },
  { id: 'experience', label: '在校经历', value: '选填 请输入' }
];

const skillsRows = computed(() => [
  { id: 'skills', label: '技能标签', value: resume.value?.skills.join('、') || '技能待补充' }
]);

async function loadResume() {
  loading.value = true;
  resume.value = await loadCurrentResume();
  loading.value = false;
}

onLoad((query) => {
  const nextSection = query?.section;
  if (nextSection === 'basic' || nextSection === 'advantage' || nextSection === 'work' || nextSection === 'education' || nextSection === 'skills') {
    section.value = nextSection;
  }

  action.value = query?.action === 'add' ? 'add' : 'edit';
  uni.setNavigationBarTitle({ title: pageTitle.value });
  void loadResume();
});

function showPendingToast(label: string) {
  uni.showToast({ title: `${label}编辑待 API 接入`, icon: 'none' });
}

function handleSave() {
  uni.showToast({ title: '保存待简历编辑 API 完整接入', icon: 'none' });
  setTimeout(() => {
    uni.navigateBack();
  }, 600);
}
</script>

<template>
  <view class="ny-page resume-edit-page">
    <view v-if="loading" class="resume-edit-page__card">
      <text class="resume-edit-page__loading">正在加载简历信息...</text>
    </view>

    <template v-if="section === 'basic'">
      <view class="resume-edit-page__list">
        <view v-for="row in basicRows" :key="row.id" class="resume-edit-page__row" @tap="showPendingToast(row.label)">
          <text class="resume-edit-page__label">{{ row.label }}</text>
          <view class="resume-edit-page__value-wrap">
            <view v-if="row.type === 'avatar'" class="resume-edit-page__avatar">{{ row.value }}</view>
            <text v-else class="resume-edit-page__value">{{ row.value }}</text>
            <text class="resume-edit-page__chevron">›</text>
          </view>
          <text v-if="row.helper" class="resume-edit-page__helper">ⓘ {{ row.helper }}</text>
        </view>
      </view>
    </template>

    <template v-else-if="section === 'advantage'">
      <view class="resume-edit-page__card">
        <text class="resume-edit-page__label">个人优势</text>
        <textarea class="resume-edit-page__textarea" :value="advantageText" placeholder="请输入个人优势" auto-height />
      </view>
    </template>

    <template v-else>
      <view class="resume-edit-page__list">
        <view
          v-for="row in section === 'work' ? workRows : section === 'education' ? educationRows : skillsRows"
          :key="row.id"
          class="resume-edit-page__row"
          @tap="showPendingToast(row.label)"
        >
          <text class="resume-edit-page__label">{{ row.label }}</text>
          <view class="resume-edit-page__value-wrap">
            <text class="resume-edit-page__value resume-edit-page__value--placeholder">{{ row.value }}</text>
            <text class="resume-edit-page__chevron">›</text>
          </view>
        </view>
      </view>
    </template>

    <view v-if="section !== 'basic'" class="resume-edit-page__actions" aria-label="简历编辑操作">
      <button class="ny-primary-button resume-edit-page__save" @tap="handleSave">保存</button>
    </view>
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

.resume-edit-page__actions {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 40;
  padding: 20rpx 32rpx calc(20rpx + env(safe-area-inset-bottom));
  border-top: 1rpx solid var(--ny-color-border-strong);
  background: #ffffff;
}

.resume-edit-page__save {
  width: 100%;
  min-height: 88rpx;
  line-height: 88rpx;
}
</style>
