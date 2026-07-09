<script setup lang="ts">
import { computed, ref } from 'vue';
import { onLoad, onShow } from '@dcloudio/uni-app';
import RuntimeState from '@/components/RuntimeState.vue';
import { loadCurrentResume } from '@/adapters/resume-adapter';
import { useLargeText } from '@/composables/useLargeText';
import type { ResumeCenterViewModel, RuntimeStateCopy } from '@/types/models';

const resume = ref<ResumeCenterViewModel | undefined>();
const loading = ref(true);
const { largeTextEnabled } = useLargeText();
const loadingStateCopy: RuntimeStateCopy = {
  state: 'loading',
  title: '正在加载简历',
  description: '正在读取当前账号的在线简历。'
};
const unavailableStateCopy: RuntimeStateCopy = {
  state: 'error',
  title: '简历暂不可用',
  description: '当前网络或账号状态无法读取简历，请稍后重试。',
  actionText: '重新加载'
};

const profileName = computed(() => resume.value?.basicInfo.name ?? '用户');
const profileMeta = computed(() =>
  [resume.value?.basicInfo.workYears, resume.value?.basicInfo.ageText, resume.value?.basicInfo.highestEducation]
    .filter((item) => item && !item.includes('待补充'))
    .join(' | ')
);
const skillList = computed(() => (resume.value?.skills.length ? resume.value.skills : resume.value?.summary.skills ?? []));
const contactItems = computed(() => [
  { id: 'phone', icon: '▣', text: resume.value?.basicInfo.mobileMasked ?? '手机号待补充' },
  { id: 'wechat', icon: '☁', text: resume.value?.basicInfo.wechatMasked ?? '微信待补充' }
]);
const expectationMeta = computed(() => {
  const expectation = resume.value?.expectation;
  if (!expectation) {
    return '岗位、城市、薪资期望待补充';
  }
  return [expectation.title, expectation.cities[0], expectation.salaryExpectation].filter(Boolean).join(' | ');
});
const attachmentText = computed(() => {
  const attachment = resume.value?.latestAttachment;
  if (!attachment) {
    return '暂未上传附件简历';
  }

  return attachment.fileName;
});
const attachmentMeta = computed(() => {
  const attachment = resume.value?.latestAttachment;
  if (!attachment) {
    return '支持 pdf / doc / docx，大小不超过 10MB；上传后会在投递校验里同步附件状态。 ';
  }

  return `最近更新于 ${attachment.uploadedAt || '刚刚'} · 当前仅展示附件信息，真实下载链路待后续接入。`;
});

async function loadResume() {
  loading.value = true;
  resume.value = await loadCurrentResume();
  loading.value = false;
}

onLoad(loadResume);
onShow(() => {
  void loadResume();
});

function openResumeEditor(section: string, action: 'edit' | 'add' = 'edit') {
  uni.navigateTo({ url: `/pages/resume/edit?section=${section}&action=${action}` });
}
</script>

<template>
  <view class="ny-page resume-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <RuntimeState v-if="loading" :copy="loadingStateCopy" />

    <RuntimeState v-else-if="!resume" :copy="unavailableStateCopy" @action="loadResume" />

    <template v-else>
      <view class="resume-page__profile ny-card">
        <view class="resume-page__avatar" aria-label="求职者头像">
          <text>{{ profileName.slice(0, 1) || '用' }}</text>
        </view>
        <view class="resume-page__profile-main">
          <view class="resume-page__profile-head">
            <view class="resume-page__profile-copy">
              <text class="resume-page__profile-name">{{ profileName }}</text>
              <text class="resume-page__profile-meta">{{ profileMeta || '经验、年龄、学历待补充' }}</text>
            </view>
            <button class="resume-page__profile-edit" aria-label="编辑个人信息" @tap="openResumeEditor('basic')">编辑</button>
          </view>
          <view class="resume-page__contacts" aria-label="联系方式">
            <view v-for="item in contactItems" :key="item.id" class="resume-page__contact-item">
              <text class="resume-page__contact-icon">{{ item.icon }}</text>
              <text class="resume-page__contact-text">{{ item.text }}</text>
            </view>
          </view>
        </view>
      </view>

      <view class="resume-page__section ny-card" @tap="openResumeEditor('expectation')">
        <view class="resume-page__section-head">
          <text class="ny-section-title">求职期望</text>
          <button class="resume-page__text-button" aria-label="编辑求职期望" @tap.stop="openResumeEditor('expectation')">编辑</button>
        </view>
        <text class="resume-page__body">{{ expectationMeta }}</text>
      </view>

      <view class="resume-page__section ny-card" @tap="openResumeEditor('advantage')">
        <view class="resume-page__section-head">
          <text class="ny-section-title">个人优势</text>
          <button class="resume-page__text-button" aria-label="编辑个人优势" @tap.stop="openResumeEditor('advantage')">编辑</button>
        </view>
        <text class="resume-page__body">{{ resume.personalAdvantage || '个人优势待补充，点击编辑完善。' }}</text>
      </view>

      <view class="resume-page__section ny-card">
        <view class="resume-page__section-head">
          <text class="ny-section-title">工作经历</text>
          <button class="resume-page__add-button" aria-label="新增工作经历" @tap="openResumeEditor('work', 'add')">
            <text class="resume-page__add-icon">+</text>
          </button>
        </view>
        <view v-for="(item, index) in resume.workExperiences" :key="item.id" class="resume-page__experience-row" @tap="openResumeEditor('work', index === 0 ? 'edit' : 'edit')">
          <view class="resume-page__experience-copy">
            <text class="resume-page__experience-title">{{ item.organization }}</text>
            <text class="resume-page__meta">{{ item.title }} · {{ item.period }}</text>
            <text class="resume-page__body">{{ item.summary }}</text>
          </view>
          <text class="resume-page__chevron">›</text>
        </view>
        <view v-if="!resume.workExperiences.length" class="resume-page__empty-line">
          <text>工作经历待补充，可点击右上角新增。</text>
        </view>
      </view>

      <view class="resume-page__section ny-card">
        <view class="resume-page__section-head">
          <text class="ny-section-title">教育经历</text>
          <button class="resume-page__add-button" aria-label="新增教育经历" @tap="openResumeEditor('education', 'add')">
            <text class="resume-page__add-icon">+</text>
          </button>
        </view>
        <template v-if="resume.educationExperiences.length">
          <view v-for="item in resume.educationExperiences" :key="item.id" class="resume-page__experience-row" @tap="openResumeEditor('education')">
            <view class="resume-page__experience-copy">
              <text class="resume-page__experience-title">{{ item.organization }}</text>
              <text class="resume-page__meta">{{ item.period }} · {{ item.title }}</text>
              <text class="resume-page__body">{{ item.summary }}</text>
            </view>
            <text class="resume-page__chevron">›</text>
          </view>
        </template>
        <view v-else class="resume-page__empty-line">
          <text>教育经历待补充，可点击右上角新增。</text>
        </view>
      </view>

      <view class="resume-page__section ny-card" @tap="openResumeEditor('skills')">
        <view class="resume-page__section-head">
          <text class="ny-section-title">技能</text>
          <button class="resume-page__text-button" aria-label="编辑技能" @tap.stop="openResumeEditor('skills')">编辑</button>
        </view>
        <view v-if="skillList.length" class="resume-page__tags">
          <text v-for="skill in skillList" :key="skill" class="resume-page__tag">{{ skill }}</text>
        </view>
        <text v-else class="resume-page__body">技能待补充，点击编辑完善。</text>
      </view>

      <view class="resume-page__section ny-card" @tap="openResumeEditor('attachment')">
        <view class="resume-page__section-head">
          <text class="ny-section-title">附件简历</text>
          <button class="resume-page__text-button" aria-label="选择附件简历" @tap.stop="openResumeEditor('attachment')">上传入口</button>
        </view>
        <text class="resume-page__body">{{ attachmentText }}</text>
        <text class="resume-page__meta">{{ attachmentMeta }}</text>
      </view>
    </template>
  </view>
</template>

<style scoped lang="scss">
.resume-page {
  display: flex;
  flex-direction: column;
  gap: var(--ny-space-3);
  padding: 20rpx var(--ny-page-padding-x) calc(var(--ny-page-padding-bottom) + env(safe-area-inset-bottom));
}

.resume-page__profile,
.resume-page__section {
  display: flex;
  flex-direction: column;
  gap: 28rpx;
  padding: 36rpx 32rpx;
}

.resume-page__profile {
  flex-direction: row;
  align-items: flex-start;
  gap: 28rpx;
}

.resume-page__avatar {
  display: flex;
  width: 112rpx;
  height: 112rpx;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border-radius: var(--ny-radius-pill);
  background: var(--ny-color-primary-light);
  color: var(--ny-color-primary);
  font-size: 40rpx;
  font-weight: 900;
  line-height: 48rpx;
}

.resume-page__profile-main,
.resume-page__profile-copy,
.resume-page__experience-copy {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
}

.resume-page__profile-main {
  gap: 20rpx;
}

.resume-page__profile-head,
.resume-page__section-head,
.resume-page__experience-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
}

.resume-page__profile-copy {
  gap: 8rpx;
}

.resume-page__profile-name {
  color: var(--ny-color-title);
  font-size: 42rpx;
  font-weight: 900;
  line-height: 56rpx;
}

.resume-page__profile-meta {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-secondary-size);
  line-height: var(--ny-font-secondary-line);
}

.resume-page__contacts {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx 36rpx;
}

.resume-page__contact-item {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 10rpx;
}

.resume-page__contact-icon {
  color: var(--ny-color-text-light);
  font-size: 28rpx;
  line-height: 32rpx;
}

.resume-page__contact-text {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-secondary-size);
  line-height: var(--ny-font-secondary-line);
}

.resume-page__profile-edit::after,
.resume-page__add-button::after {
  border: 0;
}

.resume-page__meta,
.resume-page__empty-line {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.resume-page__body {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-secondary-size);
  line-height: var(--ny-font-secondary-line);
}

.resume-page__experience-title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-secondary-size);
  font-weight: 800;
  line-height: var(--ny-font-secondary-line);
}

.resume-page__profile-edit,
.resume-page__text-button {
  flex-shrink: 0;
  margin: -18rpx -18rpx -18rpx auto;
  padding: 0 18rpx;
  border: 0;
  background: transparent;
  color: var(--ny-color-primary);
  font-size: var(--ny-font-assist-size);
  font-weight: 800;
  line-height: 88rpx;
}

.resume-page__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 14rpx;
}

.resume-page__tag {
  border-radius: var(--ny-radius-control);
  background: var(--ny-color-filter-bg);
  color: #5f666d;
  font-size: var(--ny-font-tag-size);
  line-height: var(--ny-font-tag-line);
  padding: 8rpx 18rpx;
}

.resume-page__experience-row {
  border-top: 1rpx solid var(--ny-color-border);
  padding-top: 24rpx;
}

.resume-page__experience-row:first-of-type {
  border-top: 0;
  padding-top: 0;
}

.resume-page__chevron {
  flex-shrink: 0;
  color: var(--ny-color-text-light);
  font-size: 44rpx;
  line-height: 52rpx;
}

.resume-page__add-button {
  display: flex;
  width: 88rpx;
  height: 88rpx;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin: -18rpx -18rpx -18rpx auto;
  padding: 0;
  border: 0;
  background: transparent;
}

.resume-page__add-icon {
  display: flex;
  width: 52rpx;
  height: 52rpx;
  align-items: center;
  justify-content: center;
  border: 3rpx solid var(--ny-color-text-muted);
  border-radius: var(--ny-radius-pill);
  color: var(--ny-color-text-muted);
  font-size: 36rpx;
  font-weight: 700;
  line-height: 52rpx;
}

.ny-large-text.resume-page {
  gap: 32rpx;
  padding: 24rpx 32rpx calc(var(--ny-page-padding-bottom) + env(safe-area-inset-bottom));
}

.ny-large-text.resume-page .resume-page__profile,
.ny-large-text.resume-page .resume-page__section,
.ny-large-text.resume-page :deep(.runtime-state) {
  gap: 28rpx;
  padding: 40rpx 32rpx;
}

.ny-large-text.resume-page .resume-page__profile {
  flex-direction: column;
}

.ny-large-text.resume-page .resume-page__avatar {
  width: 124rpx;
  height: 124rpx;
  font-size: 44rpx;
  line-height: 52rpx;
}

.ny-large-text.resume-page .resume-page__profile-name {
  font-size: var(--ny-font-section-size);
  line-height: var(--ny-font-section-line);
}
</style>
