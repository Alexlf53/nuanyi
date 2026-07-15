<script setup lang="ts">
import { computed } from 'vue';
import RecordStatusSection from '@/components/records/RecordStatusSection.vue';
import type { ApplicationRecord } from '@/types/models';
import {
  getInterviewActionButtonText,
  getInterviewActionSyncText,
  type InterviewAction
} from '@/pages/applications/application-detail-view';

const props = defineProps<{
  actionSubmitting: InterviewAction | '';
  application: ApplicationRecord;
  focused: boolean;
}>();

defineEmits<{
  accept: [];
  refresh: [];
  reject: [];
}>();

const interviewActionHint = computed(() => {
  const interview = props.application.interview;

  if (!interview) {
    return '';
  }

  if (interview.status === 'pending_confirmation') {
    return '提交后会同步最新面试进展；请不要重复点击。';
  }

  if (interview.statusView.isTerminal) {
    return interview.status === 'rejected'
      ? '你已拒绝本次面试邀约，当前详情仅保留结果记录。'
      : interview.statusView.label === '异常'
        ? '当前邀约已结束，当前详情仅保留结果记录。'
        : '当前面试已给出最终结果，当前详情仅保留结果记录。';
  }

  return '当前状态不需要你确认操作，请按面试安排准备或留意后续通知。';
});

const interviewSummary = computed(() => {
  const interview = props.application.interview;

  if (!interview) {
    return '';
  }

  return `第 ${interview.roundIndex} 轮 · ${interview.method} · ${interview.time}`;
});
</script>

<template>
  <view v-if="application.interview" class="application-interview-section ny-card" :class="{ 'application-interview-section--focused': focused }">
    <text v-if="focused" class="application-interview-section__focus-copy">已从面试通知进入，下面是这次邀约的当前安排。</text>
    <text class="application-interview-section__summary">{{ interviewSummary }}</text>
    <RecordStatusSection
      title="面试进展"
      :action-hint="interviewActionHint"
      :description="application.interview.statusView.description"
      :status-text="application.interview.statusView.label"
      :time-label="`面试时间：${application.interview.time}`"
      :tone="application.interview.statusView.tone"
    />
    <view class="application-interview-section__facts">
      <text>地点/链接：{{ application.interview.addressOrLink }}</text>
      <text>联系人：{{ application.interview.contactName }} {{ application.interview.contactPhone }}</text>
      <text>备注：{{ application.interview.remark }}</text>
    </view>
    <view v-if="application.interview.status === 'pending_confirmation'" class="application-interview-section__actions">
      <button
        class="ny-primary-button"
        aria-label="接受面试邀请"
        :disabled="Boolean(actionSubmitting)"
        @tap="$emit('accept')"
      >
        {{ getInterviewActionButtonText('accept', actionSubmitting) }}
      </button>
      <button
        class="ny-plain-button application-interview-section__reject-action"
        aria-label="拒绝面试邀请"
        :disabled="Boolean(actionSubmitting)"
        @tap="$emit('reject')"
      >
        {{ getInterviewActionButtonText('reject', actionSubmitting) }}
      </button>
    </view>
    <view v-if="actionSubmitting" class="application-interview-section__action-sync">
      <text>{{ getInterviewActionSyncText(actionSubmitting) }}</text>
      <text>提交完成后会自动刷新面试进展和记录页展示，请不要重复点击。</text>
    </view>
  </view>

  <view v-else class="application-interview-section ny-card">
    <text class="ny-section-title">面试进展</text>
    <text class="application-interview-section__body">暂未收到面试安排。企业有新反馈后，会在记录和消息中提醒你。</text>
    <button class="ny-plain-button application-interview-section__retry" aria-label="刷新面试进展" @tap="$emit('refresh')">刷新面试进展</button>
  </view>
</template>

<style scoped lang="scss">
.application-interview-section {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  padding: 32rpx;
}

.application-interview-section--focused {
  border: 2rpx solid var(--ny-color-primary);
}

.application-interview-section__actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
}

.application-interview-section__body,
.application-interview-section__summary,
.application-interview-section__facts {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.application-interview-section__summary {
  color: var(--ny-color-title);
  font-weight: 800;
}

.application-interview-section__focus-copy {
  color: var(--ny-color-primary);
  font-size: var(--ny-font-assist-size);
  font-weight: 800;
  line-height: var(--ny-font-assist-line);
}

.application-interview-section__facts {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 8rpx;
}

.application-interview-section__actions {
  align-items: stretch;
}

.application-interview-section__actions .ny-primary-button,
.application-interview-section__actions .ny-plain-button {
  flex: 1;
}

.application-interview-section__actions .ny-primary-button[disabled],
.application-interview-section__actions .ny-plain-button[disabled] {
  opacity: 0.62;
}

.application-interview-section__reject-action {
  color: var(--ny-color-error);
}

.application-interview-section__action-sync {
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

.application-interview-section__retry {
  align-self: flex-start;
  padding: 0 24rpx;
}

:global(.ny-large-text.application-detail) .application-interview-section {
  gap: 32rpx;
  padding: 48rpx 36rpx;
}

:global(.ny-large-text.application-detail) .application-interview-section__actions {
  align-items: flex-start;
  flex-direction: column;
  flex-wrap: wrap;
}

:global(.ny-large-text.application-detail) .application-interview-section__actions .ny-primary-button,
:global(.ny-large-text.application-detail) .application-interview-section__actions .ny-plain-button {
  width: 100%;
  flex: none;
}
</style>
