<script setup lang="ts">
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import ApplicationInterviewSection from '@/components/applications/ApplicationInterviewSection.vue';
import ApplicationResumeSnapshot from '@/components/applications/ApplicationResumeSnapshot.vue';
import ApplicationSummaryCard from '@/components/applications/ApplicationSummaryCard.vue';
import ApplicationTimeline from '@/components/applications/ApplicationTimeline.vue';
import RuntimeState from '@/components/RuntimeState.vue';
import {
  getApplicationDetail,
  loadApplicationDetailWithState
} from '@/adapters/application-adapter';
import { acceptInterviewInvitation, rejectInterviewInvitation } from '@/adapters/interview-adapter';
import { showMockToast } from '@/adapters/mp-navigation';
import { useLargeText } from '@/composables/useLargeText';
import type { ApplicationRecord, RuntimeStateCopy } from '@/types/models';
import type { InterviewAction } from './application-detail-view';

const application = ref<ApplicationRecord | undefined>(getApplicationDetail());
const { largeTextEnabled } = useLargeText();
const applicationId = ref<string>();
const focusInterview = ref(false);
const loadingDetail = ref(false);
const detailNotice = ref('');
const detailError = ref('');
const actionSubmitting = ref<InterviewAction | ''>('');

const loadingCopy: RuntimeStateCopy = {
  state: 'loading',
  title: '正在同步面试进展',
  description: '正在读取这次投递关联的面试安排，请稍候。'
};

const fallbackCopy: RuntimeStateCopy = {
  state: 'error',
  title: '投递详情暂时没有同步成功',
  description: '面试详情暂时没有同步成功，已先展示可查看详情，稍后重试刷新会重新同步最新进度和时间。',
  actionText: '重试'
};

onLoad((query) => {
  applicationId.value = typeof query?.id === 'string' ? query.id : undefined;
  focusInterview.value = query?.focus === 'interview';
  application.value = getApplicationDetail(applicationId.value);
  void refreshApplicationDetail();
});

async function refreshApplicationDetail(apiNotice = '') {
  loadingDetail.value = true;
  detailError.value = '';
  detailNotice.value = '';
  const result = await loadApplicationDetailWithState(applicationId.value);
  application.value = result.data;
  loadingDetail.value = false;
  detailNotice.value = result.source === 'api' ? apiNotice : result.notice ?? '';
  detailError.value = result.source === 'fallback' ? result.notice ?? fallbackCopy.description : '';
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

  application.value = result.data;
  detailNotice.value = result.source === 'api'
    ? action === 'accept'
      ? '已提交参加确认，状态会回流为待面试。'
      : '已提交拒绝反馈，状态会回流为已拒绝。'
    : result.notice ?? '';

  if (result.source === 'api') {
    showMockToast(result.message);
    detailNotice.value = action === 'accept' ? '已确认参加面试，最新状态已同步为待面试。' : '已拒绝面试邀约，最新状态已同步为已拒绝。';
    actionSubmitting.value = '';
    await refreshApplicationDetail('已同步最新面试进展。');
    return;
  }

  detailError.value = result.notice ?? (action === 'accept' ? '接受面试暂时没有提交成功，请稍后重试。' : '拒绝面试暂时没有提交成功，请稍后重试。');
  actionSubmitting.value = '';
  showMockToast(result.message);
}
</script>

<template>
  <view class="ny-page application-detail" :class="{ 'ny-large-text': largeTextEnabled }">
    <ApplicationSummaryCard v-if="application" :application="application" />
    <view v-if="application" class="application-detail__status-source ny-card" role="region" aria-label="投递状态来源">
      <text class="application-detail__status-source-title">本次反馈</text>
      <text class="application-detail__status-source-body">状态来源：{{ application.statusSourceText ?? '系统记录' }}</text>
      <text v-if="application.latestRemark" class="application-detail__status-source-body">最新说明：{{ application.latestRemark }}</text>
      <text class="application-detail__status-source-body">更新时间：{{ application.updatedAt }}</text>
    </view>
    <ApplicationTimeline v-if="application" :timeline="application.timeline" />

    <RuntimeState v-if="loadingDetail" :copy="loadingCopy" compact />
    <view v-else-if="detailError" class="application-detail__notice ny-card application-detail__notice--error" role="status" aria-label="投递详情同步失败">
      <text>{{ detailError }}</text>
      <button class="ny-plain-button application-detail__retry" aria-label="重新同步投递详情" @tap="refreshApplicationDetail">重试刷新</button>
    </view>
    <view v-else-if="detailNotice" class="application-detail__notice ny-card" role="status" aria-label="投递详情同步提示">
      <text>{{ detailNotice }}</text>
    </view>

    <ApplicationInterviewSection
      v-if="application"
      :action-submitting="actionSubmitting"
      :application="application"
      :focused="focusInterview"
      @accept="submitInterviewAction('accept')"
      @refresh="refreshApplicationDetail"
      @reject="submitInterviewAction('reject')"
    />

    <ApplicationResumeSnapshot v-if="application" :completion="application.resumeSnapshotCompletion" @open="showMockToast('简历快照暂不可查看')" />
  </view>
</template>

<style scoped lang="scss">
.application-detail {
  display: flex;
  flex-direction: column;
  gap: var(--ny-space-3);
  padding: 20rpx var(--ny-page-padding-x) 0;
}

.application-detail__notice {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  padding: 32rpx;
}

.application-detail__status-source {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  padding: 32rpx;
}

.application-detail__status-source-title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-secondary-size);
  font-weight: 800;
  line-height: var(--ny-font-secondary-line);
}

.application-detail__status-source-body {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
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
.ny-large-text.application-detail .application-detail__status-source {
  gap: 20rpx;
  border-radius: 36rpx;
  padding: 40rpx 32rpx;
}

.ny-large-text.application-detail .application-detail__retry {
  width: 100%;
  min-height: 96rpx;
}
</style>
