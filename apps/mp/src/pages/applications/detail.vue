<script setup lang="ts">
import { computed, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import BottomActionBar from '@/components/BottomActionBar.vue';
import EntityAvatar from '@/components/EntityAvatar.vue';
import JobCard from '@/components/JobCard.vue';
import ApplicationInterviewSection from '@/components/applications/ApplicationInterviewSection.vue';
import ApplicationTimeline from '@/components/applications/ApplicationTimeline.vue';
import RuntimeState from '@/components/RuntimeState.vue';
import { loadApplicationDetailWithState } from '@/adapters/application-adapter';
import { acceptInterviewInvitation, rejectInterviewInvitation } from '@/adapters/interview-adapter';
import { navigateToMiniappPage, showMockToast } from '@/adapters/mp-navigation';
import { useLargeText } from '@/composables/useLargeText';
import type { ApplicationRecord, RuntimeStateCopy } from '@/types/models';
import type { InterviewAction } from './application-detail-view';

const application = ref<ApplicationRecord>();
const { largeTextEnabled } = useLargeText();
const applicationId = ref<string>();
const focusInterview = ref(false);
const loadingDetail = ref(false);
const detailNotice = ref('');
const detailError = ref('');
const actionSubmitting = ref<InterviewAction | ''>('');
const snapshotOnly = ref(false);
const pageTitle = computed(() => snapshotOnly.value ? '职位快照' : '投递详情');
const jobLocationStaticMap = '/static/jobs/job-location-static-map.jpg';
const snapshotCompanyMeta = computed(() => application.value
  ? [application.value.job.companyScale, application.value.job.companyIndustry]
    .filter((value) => !value.endsWith('待同步'))
    .join(' · ')
  : '');
const snapshotDistanceText = computed(() => {
  const distance = application.value?.job.distanceText.trim();
  return distance ? `距住址${distance}` : '距离暂不可用';
});

const loadingCopy: RuntimeStateCopy = {
  state: 'loading',
  title: '正在同步面试进展',
  description: '正在读取这次投递关联的面试安排，请稍候。'
};

const errorCopy: RuntimeStateCopy = {
  state: 'error',
  title: '投递详情暂时没有同步成功',
  description: '请检查网络后重试同步最新投递和面试进展。',
  actionText: '重试'
};

onLoad((query) => {
  applicationId.value = typeof query?.id === 'string' ? query.id : undefined;
  focusInterview.value = query?.focus === 'interview';
  snapshotOnly.value = query?.view === 'snapshot';
  uni.setNavigationBarTitle({ title: pageTitle.value });
  void refreshApplicationDetail();
});

function openJobSnapshot() {
  navigateToMiniappPage(`/pages/applications/detail?id=${encodeURIComponent(applicationId.value ?? '')}&view=snapshot`);
}

async function refreshApplicationDetail(apiNotice = '') {
  loadingDetail.value = true;
  detailError.value = '';
  detailNotice.value = '';
  const result = await loadApplicationDetailWithState(applicationId.value);
  application.value = result.data;
  loadingDetail.value = false;
  detailNotice.value = result.source === 'api' ? apiNotice : result.notice ?? '';
  detailError.value = result.source === 'error' ? result.notice ?? errorCopy.description : '';
}

async function submitInterviewAction(action: InterviewAction) {
  const interview = application.value?.interview;
  if (actionSubmitting.value || interview?.status !== 'pending_confirmation') {
    return;
  }

  actionSubmitting.value = action;
  detailNotice.value = '';
  detailError.value = '';
  const result = action === 'accept'
    ? await acceptInterviewInvitation(applicationId.value, interview.interviewId)
    : await rejectInterviewInvitation(applicationId.value, interview.interviewId);

  if (result.data) application.value = result.data;
  detailNotice.value = result.source === 'api'
    ? action === 'accept'
      ? '已提交参加确认，状态会回流为待面试。'
      : '已提交拒绝反馈，状态会回流为已拒绝。'
    : result.notice ?? '';

  if (result.source === 'api') {
    showMockToast(result.message);
    detailNotice.value = action === 'accept' ? '已确认参加面试，最新状态已同步为待面试。' : '已拒绝面试邀约，最新状态已同步为已拒绝。';
    await refreshApplicationDetail('已同步最新面试进展。');
    uni.$emit('records-data-changed');
    actionSubmitting.value = '';
    return;
  }

  detailError.value = result.notice ?? (action === 'accept' ? '接受面试暂时没有提交成功，请稍后重试。' : '拒绝面试暂时没有提交成功，请稍后重试。');
  actionSubmitting.value = '';
  showMockToast(result.message);
}
</script>

<template>
  <view class="ny-page application-detail" :class="{ 'ny-large-text': largeTextEnabled }">
    <RuntimeState v-if="loadingDetail" :copy="loadingCopy" compact />
    <view v-else-if="detailError" class="application-detail__notice ny-card application-detail__notice--error" role="status" aria-label="投递详情同步失败">
      <text>{{ detailError }}</text>
      <button class="ny-plain-button application-detail__retry" aria-label="重新同步投递详情" @tap="refreshApplicationDetail">重试刷新</button>
    </view>
    <view v-else-if="detailNotice" class="application-detail__notice ny-card" role="status" aria-label="投递详情同步提示">
      <text>{{ detailNotice }}</text>
    </view>

    <template v-else-if="application">
      <template v-if="snapshotOnly">
        <JobCard :interactive="false" :job="application.job" />
        <view class="application-detail__snapshot-section ny-card">
          <text class="ny-section-title">职位详情</text>
          <text class="application-detail__snapshot-body">{{ application.job.detail }}</text>
        </view>
        <view v-if="application.job.benefits.length" class="application-detail__snapshot-section ny-card">
          <text class="ny-section-title">员工福利</text>
          <view class="application-detail__snapshot-tags">
            <text v-for="tag in application.job.benefits" :key="tag" class="application-detail__snapshot-tag">{{ tag }}</text>
          </view>
        </view>
        <view class="application-detail__snapshot-section ny-card">
          <text class="ny-section-title">工作地址</text>
          <view class="application-detail__snapshot-company">
            <EntityAvatar
              :image-url="application.job.companyLogoUrl"
              kind="company"
              :name="application.job.companyName"
              shape="rounded"
              size="medium"
            />
            <view class="application-detail__snapshot-company-copy">
              <text class="application-detail__snapshot-company-name">{{ application.job.companyName }}</text>
              <text v-if="snapshotCompanyMeta" class="application-detail__snapshot-body">{{ snapshotCompanyMeta }}</text>
            </view>
          </view>
          <view class="application-detail__snapshot-map" role="img" :aria-label="`工作地点示意图：${application.job.workAddress}`">
            <image class="application-detail__snapshot-map-image" :src="jobLocationStaticMap" mode="aspectFill" />
            <text class="application-detail__snapshot-map-address">{{ application.job.workAddress }}</text>
          </view>
          <text class="application-detail__snapshot-body">{{ snapshotDistanceText }}</text>
        </view>
      </template>

      <template v-else>
        <JobCard :interactive="false" :job="application.job" />
        <view class="application-detail__record ny-card" role="region" aria-label="投递记录">
          <text class="ny-section-title">投递记录</text>
          <ApplicationTimeline :timeline="application.timeline" />
          <ApplicationInterviewSection
            :action-submitting="actionSubmitting"
            :application="application"
            :focused="focusInterview"
            @accept="submitInterviewAction('accept')"
            @reject="submitInterviewAction('reject')"
          />
        </view>
        <BottomActionBar aria-label="投递详情操作" primary-text="查看职位快照" @primary="openJobSnapshot" />
      </template>
    </template>
  </view>
</template>

<style scoped lang="scss">
.application-detail {
  display: flex;
  flex-direction: column;
  gap: var(--ny-space-3);
  padding: 20rpx var(--ny-page-padding-x) 220rpx;
}

.application-detail__notice {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  padding: 32rpx;
}

.application-detail__record,
.application-detail__snapshot-section {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  padding: 32rpx;
}

.application-detail__record :deep(.application-timeline),
.application-detail__record :deep(.application-interview-section) {
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
}

.application-detail__record :deep(.application-interview-section) {
  border-top: 1rpx solid var(--ny-color-border);
  padding-top: 20rpx;
}

.application-detail__snapshot-body {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-secondary-size);
  line-height: var(--ny-font-secondary-line);
}

.application-detail__snapshot-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.application-detail__snapshot-company {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.application-detail__snapshot-company-copy {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 4rpx;
}

.application-detail__snapshot-company-name {
  color: var(--ny-color-title);
  font-size: var(--ny-font-body-size);
  font-weight: 800;
  line-height: var(--ny-font-body-line);
}

.application-detail__snapshot-map {
  position: relative;
  height: 360rpx;
  overflow: hidden;
  border-radius: var(--ny-radius-control);
  background: var(--ny-color-filter-bg);
}

.application-detail__snapshot-map-image {
  width: 100%;
  height: 100%;
}

.application-detail__snapshot-map-address {
  position: absolute;
  top: 12%;
  left: 50%;
  max-width: calc(100% - 48rpx);
  transform: translateX(-50%);
  border-radius: var(--ny-radius-control);
  background: rgba(255, 255, 255, 0.94);
  color: var(--ny-color-title);
  font-size: var(--ny-font-assist-size);
  font-weight: 700;
  line-height: var(--ny-font-assist-line);
  padding: 10rpx 16rpx;
  text-align: center;
  white-space: nowrap;
}

.application-detail__snapshot-tag {
  border-radius: var(--ny-radius-control);
  background: var(--ny-color-filter-bg);
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-tag-size);
  line-height: var(--ny-font-tag-line);
  padding: 8rpx 16rpx;
}

.application-detail__notice {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.application-detail__notice--error {
  border: 2rpx solid var(--ny-color-warning);
}

.application-detail__retry {
  align-self: flex-start;
  padding: 0 24rpx;
}

.ny-large-text.application-detail .application-detail__notice,
.ny-large-text.application-detail .application-detail__record,
.ny-large-text.application-detail .application-detail__snapshot-section {
  gap: 20rpx;
  border-radius: 36rpx;
  padding: 40rpx 32rpx;
}

.ny-large-text.application-detail .application-detail__retry {
  width: 100%;
  min-height: 96rpx;
}
</style>
