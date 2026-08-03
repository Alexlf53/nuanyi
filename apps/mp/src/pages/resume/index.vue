<script setup lang="ts">
import { computed, ref } from 'vue';
import { onLoad, onShow } from '@dcloudio/uni-app';
import EntityAvatar from '@/components/EntityAvatar.vue';
import RuntimeState from '@/components/RuntimeState.vue';
import { loadCurrentResume } from '@/adapters/resume-adapter';
import { loadMiniappProfileAvatarImage, loadMiniappProfileAvatarOriginalImage } from '@/adapters/miniapp-profile-avatar-api';
import { loadJobExpectations } from '@/adapters/job-expectation-store';
import { navigateToMiniappPage } from '@/adapters/mp-navigation';
import { useLargeText } from '@/composables/useLargeText';
import type { ResumeCenterViewModel, RuntimeStateCopy } from '@/types/models';
import type { MiniappProfileAvatarDto } from '@nuanyi/shared-kernel';
import type { StoredJobExpectation } from '@/adapters/job-expectation-mapper';
import { createResumeDisplayData } from './resume-display';

const resume = ref<ResumeCenterViewModel | undefined>();
const jobExpectations = ref<StoredJobExpectation[]>([]);
const loading = ref(true);
const avatarUrl = ref<string>();
const avatar = ref<MiniappProfileAvatarDto>();
const skipNextShowRefresh = ref(false);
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
const resumeDisplay = computed(() => resume.value && createResumeDisplayData(resume.value, jobExpectations.value));
async function loadResume() {
  loading.value = true;
  const [currentResume, expectations] = await Promise.all([loadCurrentResume(), loadJobExpectations()]);
  resume.value = currentResume;
  avatar.value = currentResume?.avatar;
  jobExpectations.value = expectations;
  loading.value = false;

  avatarUrl.value = undefined;
  if (currentResume?.avatar) {
    void loadMiniappProfileAvatarImage(currentResume.avatar, 'large').then((nextAvatarUrl) => {
      avatarUrl.value = nextAvatarUrl;
    });
  }
}

onLoad(() => {
  skipNextShowRefresh.value = true;
  void loadResume();
});

onShow(() => {
  if (skipNextShowRefresh.value) {
    skipNextShowRefresh.value = false;
    return;
  }

  void loadResume();
});

function openResumeEditor(section: string, action: 'edit' | 'add' = 'edit', index?: number) {
  const indexQuery = index === undefined ? '' : `&index=${index}`;
  navigateToMiniappPage(`/pages/resume/edit?section=${section}&action=${action}${indexQuery}`);
}

function openJobExpectations() {
  navigateToMiniappPage('/pages/jobs/expectations');
}

function previewAvatar() {
  const currentAvatar = avatar.value;
  if (!currentAvatar) return;

  void loadMiniappProfileAvatarOriginalImage(currentAvatar).then((originalImageUrl) => {
    if (originalImageUrl) {
      uni.previewImage({ current: originalImageUrl, urls: [originalImageUrl] });
    }
  });
}
</script>

<template>
  <view class="ny-page resume-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <RuntimeState v-if="loading" :copy="loadingStateCopy" />

    <RuntimeState v-else-if="!resume" :copy="unavailableStateCopy" @action="loadResume" />

    <template v-else-if="resumeDisplay">
      <view class="resume-page__profile ny-card" role="button" tabindex="0" aria-label="编辑个人信息" @tap="openResumeEditor('basic')">
        <EntityAvatar @tap.stop="previewAvatar" kind="user" :image-url="avatarUrl" :name="profileName" shape="circle" size="large" />
        <view class="resume-page__profile-main">
          <view class="resume-page__profile-head">
            <view class="resume-page__profile-copy">
              <text class="resume-page__profile-name">{{ profileName }}</text>
              <text class="resume-page__profile-meta">{{ profileMeta || '经验、年龄、学历待补充' }}</text>
            </view>
            <button class="resume-page__profile-edit" aria-label="编辑个人信息" @tap="openResumeEditor('basic')">编辑</button>
          </view>
        </view>
      </view>

      <view class="resume-page__section ny-card" role="button" tabindex="0" aria-label="管理求职期望" @tap="openJobExpectations">
        <view class="resume-page__section-head">
          <text class="ny-section-title">求职期望</text>
          <button class="resume-page__text-button" aria-label="管理求职期望" @tap.stop="openJobExpectations">管理</button>
        </view>
        <text v-for="summary in resumeDisplay.expectations" :key="summary.id" class="resume-page__body">{{ summary.text }}</text>
      </view>

      <view class="resume-page__section ny-card" role="button" tabindex="0" aria-label="编辑个人优势" @tap="openResumeEditor('advantage')">
        <view class="resume-page__section-head">
          <text class="ny-section-title">个人优势</text>
          <button class="resume-page__text-button" aria-label="编辑个人优势" @tap.stop="openResumeEditor('advantage')">编辑</button>
        </view>
        <text v-if="resume.personalAdvantage && !resume.personalAdvantage.includes('待补充')" class="resume-page__body">{{ resume.personalAdvantage }}</text>
      </view>

      <view class="resume-page__section ny-card" role="button" tabindex="0" aria-label="新增工作经历" @tap="openResumeEditor('work', 'add')">
        <view class="resume-page__section-head">
          <text class="ny-section-title">工作经历</text>
          <button class="resume-page__text-button" aria-label="新增工作经历" @tap.stop="openResumeEditor('work', 'add')">新增</button>
        </view>
        <view v-for="(item, index) in resumeDisplay.workExperiences" :key="item.id" class="resume-page__experience-row" role="button" tabindex="0" :aria-label="item.ariaLabel" @tap="openResumeEditor('work', 'edit', index)">
          <view class="resume-page__experience-copy">
            <text v-for="field in item.fields" :key="field.label" class="resume-page__body"><text class="resume-page__field-label">{{ field.label }}：</text>{{ field.value }}</text>
            <view class="resume-page__experience-field">
              <text class="resume-page__body resume-page__field-label">{{ item.content.label }}</text>
              <text class="resume-page__body">{{ item.content.value }}</text>
            </view>
            <view v-if="item.performance" class="resume-page__experience-field">
              <text class="resume-page__body resume-page__field-label">{{ item.performance.label }}</text>
              <text class="resume-page__body">{{ item.performance.value }}</text>
            </view>
          </view>
          <text class="resume-page__chevron">›</text>
        </view>
      </view>

      <view class="resume-page__section ny-card" role="button" tabindex="0" aria-label="新增教育经历" @tap="openResumeEditor('education', 'add')">
        <view class="resume-page__section-head">
          <text class="ny-section-title">教育经历</text>
          <button class="resume-page__text-button" aria-label="新增教育经历" @tap.stop="openResumeEditor('education', 'add')">新增</button>
        </view>
        <template v-if="resumeDisplay.educationExperiences.length">
          <view v-for="(item, index) in resumeDisplay.educationExperiences" :key="item.id" class="resume-page__experience-row" role="button" tabindex="0" :aria-label="item.ariaLabel" @tap="openResumeEditor('education', 'edit', index)">
            <view class="resume-page__experience-copy">
              <text v-for="field in item.fields" :key="field.label" class="resume-page__body"><text class="resume-page__field-label">{{ field.label }}：</text>{{ field.value }}</text>
            </view>
            <text class="resume-page__chevron">›</text>
          </view>
        </template>
      </view>

      <view class="resume-page__section ny-card" role="button" tabindex="0" aria-label="编辑技能" @tap="openResumeEditor('skills')">
        <view class="resume-page__section-head">
          <text class="ny-section-title">技能</text>
          <button class="resume-page__text-button" aria-label="编辑技能" @tap.stop="openResumeEditor('skills')">编辑</button>
        </view>
        <view v-if="skillList.length" class="resume-page__tags">
          <text v-for="skill in skillList" :key="skill" class="resume-page__tag">{{ skill }}</text>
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

.resume-page__experience-copy {
  gap: 10rpx;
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

.resume-page__profile-edit::after,
.resume-page__add-button::after {
  border: 0;
}

.resume-page__meta {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.resume-page__body {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-secondary-size);
  line-height: var(--ny-font-secondary-line);
}

.resume-page__field-label {
  color: var(--ny-color-title);
  font-weight: 800;
}

.resume-page__experience-field {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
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

.ny-large-text.resume-page .resume-page__profile-name {
  font-size: var(--ny-font-section-size);
  line-height: var(--ny-font-section-line);
}
</style>
