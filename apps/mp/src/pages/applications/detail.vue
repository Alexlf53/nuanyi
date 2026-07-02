<script setup lang="ts">
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import RuntimeState from '@/components/RuntimeState.vue';
import StatusBadge from '@/components/StatusBadge.vue';
import {
  getApplicationDetail,
  loadApplicationDetailWithState
} from '@/adapters/application-adapter';
import { acceptInterviewInvitation, rejectInterviewInvitation } from '@/adapters/interview-adapter';
import { showMockToast } from '@/adapters/mp-navigation';
import { useLargeText } from '@/composables/useLargeText';
import type { RuntimeStateCopy } from '@/types/models';
import {
  getInterviewActionButtonText,
  getInterviewActionSyncText,
  type InterviewAction
} from './application-detail-view';

const application = ref(getApplicationDetail());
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
  title: '面试详情暂时没有同步成功',
  description: '已先展示本地投递详情和可用进展。你可以稍后重试刷新。',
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
  if (actionSubmitting.value || application.value.interview?.status !== 'pending_confirmation') {
    return;
  }

  actionSubmitting.value = action;
  detailNotice.value = '';
  detailError.value = '';
  const result = action === 'accept'
    ? await acceptInterviewInvitation(applicationId.value, application.value.interview.interviewId)
    : await rejectInterviewInvitation(applicationId.value, application.value.interview.interviewId);

  application.value = result.data;
  detailNotice.value = result.source === 'api' ? '已提交面试反馈，正在同步最新面试进展。' : result.notice ?? '';

  if (result.source === 'api') {
    showMockToast(result.message);
    await refreshApplicationDetail(`${result.message}，已同步最新面试进展。`);
    actionSubmitting.value = '';
    return;
  }

  actionSubmitting.value = '';
  showMockToast(result.message);
}
</script>

<template>
  <view class="ny-page application-detail" :class="{ 'ny-large-text': largeTextEnabled }">
    <view class="application-detail__summary ny-card">
      <view class="application-detail__headline">
        <text class="application-detail__title">{{ application.job.title }}</text>
        <text class="application-detail__salary">{{ application.job.salaryRange }}</text>
      </view>
      <text class="application-detail__meta">{{ application.job.companyName }} · {{ application.job.workDistrict }}</text>
      <view class="application-detail__status">
        <StatusBadge :text="application.statusText" :tone="application.statusTone" />
        <text class="application-detail__time">更新于 {{ application.updatedAt }}</text>
      </view>
    </view>

    <view class="application-detail__section ny-card">
      <text class="ny-section-title">进度时间线</text>
      <view v-for="item in application.timeline" :key="item.id" class="application-detail__timeline">
        <view class="application-detail__dot" />
        <view class="application-detail__timeline-copy">
          <text class="application-detail__timeline-title">{{ item.statusText }}</text>
          <text class="application-detail__meta">{{ item.time }} · {{ item.sourceText }}</text>
          <text class="application-detail__body">{{ item.remark }}</text>
        </view>
      </view>
    </view>

    <RuntimeState v-if="loadingDetail" :copy="loadingCopy" compact />
    <RuntimeState v-else-if="detailError" :copy="fallbackCopy" compact @action="refreshApplicationDetail" />
    <view v-else-if="detailNotice" class="application-detail__notice ny-card">
      <text>{{ detailNotice }}</text>
    </view>

    <view v-if="application.interview" class="application-detail__section ny-card" :class="{ 'application-detail__section--focused': focusInterview }">
      <view class="application-detail__section-head">
        <text class="ny-section-title">面试进展</text>
        <StatusBadge :text="application.interview.statusView.label" :tone="application.interview.statusView.tone" />
      </view>
      <text v-if="focusInterview" class="application-detail__focus-copy">已从面试通知进入，下面是这次邀约的当前安排。</text>
      <text class="application-detail__body">{{ application.interview.statusView.description }}</text>
      <view class="application-detail__facts">
        <text>轮次：第 {{ application.interview.roundIndex }} 轮</text>
        <text>时间：{{ application.interview.time }}</text>
        <text>方式：{{ application.interview.method }}</text>
        <text>地点/链接：{{ application.interview.addressOrLink }}</text>
        <text>联系人：{{ application.interview.contactName }} {{ application.interview.contactPhone }}</text>
        <text>备注：{{ application.interview.remark }}</text>
      </view>
      <view v-if="application.interview.status === 'pending_confirmation'" class="application-detail__actions">
        <button
          class="ny-primary-button"
          :disabled="Boolean(actionSubmitting)"
          @tap="submitInterviewAction('accept')"
        >
          {{ getInterviewActionButtonText('accept', actionSubmitting) }}
        </button>
        <button
          class="ny-plain-button application-detail__reject-action"
          :disabled="Boolean(actionSubmitting)"
          @tap="submitInterviewAction('reject')"
        >
          {{ getInterviewActionButtonText('reject', actionSubmitting) }}
        </button>
      </view>
      <view v-if="actionSubmitting" class="application-detail__action-sync">
        <text>{{ getInterviewActionSyncText(actionSubmitting) }}</text>
        <text>提交完成后会自动刷新面试进展和记录页展示，请不要重复点击。</text>
      </view>
      <text v-if="application.interview.status === 'pending_confirmation'" class="application-detail__body">提交后会同步最新面试进展；请不要重复点击。</text>
      <text v-else-if="application.interview.statusView.isTerminal" class="application-detail__body">企业可能再次发起邀约，请留意后续记录和消息。</text>
      <text v-else class="application-detail__body">当前状态不需要你确认操作，请按面试安排准备或留意后续通知。</text>
    </view>

    <view v-else class="application-detail__section ny-card">
      <text class="ny-section-title">面试进展</text>
      <text class="application-detail__body">暂未收到面试安排。企业有新反馈后，会在记录和消息中提醒你；当前页面不会展示平台线索处理状态。</text>
      <button class="ny-plain-button application-detail__retry" @tap="refreshApplicationDetail">刷新面试进展</button>
    </view>

    <view class="application-detail__section ny-card">
      <text class="ny-section-title">简历快照</text>
      <text v-if="application.resumeSnapshotCompletion" class="application-detail__body">投递时简历快照完整度 {{ application.resumeSnapshotCompletion.score }}%。</text>
      <text v-else class="application-detail__body">投递时在线简历快照已生成，后续将由 API 返回快照入口。</text>
      <button class="ny-plain-button" @tap="showMockToast('简历快照待 API 接入')">查看简历快照</button>
    </view>
  </view>
</template>

<style scoped lang="scss">
.application-detail {
  display: flex;
  flex-direction: column;
  gap: var(--ny-space-3);
  padding: 20rpx var(--ny-page-padding-x) 0;
}

.application-detail__summary,
.application-detail__section,
.application-detail__notice {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  padding: 32rpx;
}

.application-detail__notice {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.application-detail__action-sync {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
  border-radius: var(--ny-radius-control);
  background: var(--ny-color-info-bg);
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
  padding: 18rpx 20rpx;
}

.application-detail__section--focused {
  border: 2rpx solid var(--ny-color-primary);
}

.application-detail__headline,
.application-detail__status,
.application-detail__section-head,
.application-detail__actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
}

.application-detail__title {
  flex: 1;
  color: var(--ny-color-title);
  font-size: var(--ny-font-title-size);
  font-weight: 900;
  line-height: var(--ny-font-title-line);
}

.application-detail__salary {
  flex-shrink: 0;
  color: var(--ny-color-primary);
  font-size: var(--ny-font-job-salary-size);
  font-weight: 900;
  line-height: var(--ny-font-job-salary-line);
}

.application-detail__meta,
.application-detail__time,
.application-detail__body,
.application-detail__facts {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.application-detail__time {
  color: var(--ny-color-text-muted);
}

.application-detail__focus-copy {
  color: var(--ny-color-primary);
  font-size: var(--ny-font-assist-size);
  font-weight: 800;
  line-height: var(--ny-font-assist-line);
}

.application-detail__timeline {
  display: flex;
  gap: 18rpx;
}

.application-detail__dot {
  width: 18rpx;
  height: 18rpx;
  flex-shrink: 0;
  margin-top: 14rpx;
  border-radius: var(--ny-radius-pill);
  background: var(--ny-color-primary);
}

.application-detail__timeline-copy,
.application-detail__facts {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 8rpx;
}

.application-detail__timeline-title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-secondary-size);
  font-weight: 800;
  line-height: var(--ny-font-secondary-line);
}

.application-detail__actions {
  align-items: stretch;
}

.application-detail__retry {
  align-self: flex-start;
  padding: 0 24rpx;
}

.application-detail__reject-action {
  color: var(--ny-color-error);
}

.application-detail__actions .ny-primary-button[disabled],
.application-detail__actions .ny-plain-button[disabled] {
  opacity: 0.62;
}

.application-detail__actions .ny-primary-button,
.application-detail__actions .ny-plain-button {
  flex: 1;
}

.ny-large-text.application-detail .application-detail__summary,
.ny-large-text.application-detail .application-detail__section {
  gap: 32rpx;
  padding: 48rpx 36rpx;
}

.ny-large-text.application-detail .application-detail__headline,
.ny-large-text.application-detail .application-detail__status,
.ny-large-text.application-detail .application-detail__section-head,
.ny-large-text.application-detail .application-detail__actions {
  align-items: flex-start;
  flex-direction: column;
  flex-wrap: wrap;
}

.ny-large-text.application-detail .application-detail__title,
.ny-large-text.application-detail .application-detail__salary {
  flex-basis: 100%;
}

.ny-large-text.application-detail .application-detail__salary {
  text-align: left;
}

.ny-large-text.application-detail .application-detail__timeline {
  gap: 24rpx;
}

.ny-large-text.application-detail .application-detail__actions .ny-primary-button,
.ny-large-text.application-detail .application-detail__actions .ny-plain-button {
  width: 100%;
  flex: none;
}
</style>
