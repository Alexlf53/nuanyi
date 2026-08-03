<script setup lang="ts">
import type { ApplicationRecord } from '@/types/models';
import type { InterviewAction } from '@/pages/applications/application-detail-view';

defineProps<{
  application: ApplicationRecord;
  submittingAction: InterviewAction | '';
}>();

defineEmits<{
  close: [];
  accept: [];
  reject: [];
}>();
</script>

<template>
  <view class="interview-arrangement-dialog" role="dialog" aria-modal="true" aria-label="面试安排详情">
    <view class="interview-arrangement-dialog__backdrop" @tap="$emit('close')" />
    <view class="interview-arrangement-dialog__panel">
      <view class="interview-arrangement-dialog__head">
        <text class="interview-arrangement-dialog__title">已邀约面试</text>
        <button class="interview-arrangement-dialog__close" aria-label="关闭面试安排详情" @tap="$emit('close')">关闭</button>
      </view>
      <scroll-view class="interview-arrangement-dialog__body" scroll-y>
        <view class="interview-arrangement-dialog__field">
          <text class="interview-arrangement-dialog__label">公司名称</text>
          <text class="interview-arrangement-dialog__value">{{ application.job.companyName }}</text>
        </view>
        <view v-if="application.interview?.time" class="interview-arrangement-dialog__field">
          <text class="interview-arrangement-dialog__label">面试时间</text>
          <text class="interview-arrangement-dialog__value">{{ application.interview.time }}</text>
        </view>
        <view v-if="application.interview?.method" class="interview-arrangement-dialog__field">
          <text class="interview-arrangement-dialog__label">面试方式</text>
          <text class="interview-arrangement-dialog__value">{{ application.interview.method }}</text>
        </view>
        <view v-if="application.interview?.method === '现场面试' && application.interview.interviewLocation" class="interview-arrangement-dialog__field">
          <text class="interview-arrangement-dialog__label">现场面试地点</text>
          <text class="interview-arrangement-dialog__value">{{ application.interview.interviewLocation }}</text>
        </view>
        <view v-if="application.interview?.method === '线上面试' && application.interview.interviewLink" class="interview-arrangement-dialog__field">
          <text class="interview-arrangement-dialog__label">线上面试链接</text>
          <text class="interview-arrangement-dialog__value">{{ application.interview.interviewLink }}</text>
        </view>
        <view v-if="application.interview?.contactName" class="interview-arrangement-dialog__field">
          <text class="interview-arrangement-dialog__label">联系人</text>
          <text class="interview-arrangement-dialog__value">{{ application.interview.contactName }}</text>
        </view>
        <view v-if="application.interview?.contactMobile" class="interview-arrangement-dialog__field">
          <text class="interview-arrangement-dialog__label">联系电话</text>
          <text class="interview-arrangement-dialog__value">{{ application.interview.contactMobile }}</text>
        </view>
        <view v-if="application.interview?.remark" class="interview-arrangement-dialog__field">
          <text class="interview-arrangement-dialog__label">备注</text>
          <text class="interview-arrangement-dialog__value">{{ application.interview.remark }}</text>
        </view>
      </scroll-view>
      <view class="interview-arrangement-dialog__actions">
        <button class="ny-primary-button" :disabled="Boolean(submittingAction)" @tap="$emit('accept')">
          {{ submittingAction === 'accept' ? '正在接受...' : '接受面试' }}
        </button>
        <button class="ny-plain-button interview-arrangement-dialog__reject" :disabled="Boolean(submittingAction)" @tap="$emit('reject')">
          {{ submittingAction === 'reject' ? '正在拒绝...' : '拒绝面试' }}
        </button>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.interview-arrangement-dialog,
.interview-arrangement-dialog__backdrop {
  position: fixed;
  inset: 0;
}

.interview-arrangement-dialog {
  z-index: 60;
  display: flex;
  align-items: flex-end;
}

.interview-arrangement-dialog__backdrop {
  background: var(--ny-color-overlay);
}

.interview-arrangement-dialog__panel {
  position: relative;
  display: flex;
  width: 100%;
  max-height: 82vh;
  flex-direction: column;
  border-radius: var(--ny-radius-panel) var(--ny-radius-panel) 0 0;
  background: var(--ny-color-card-bg);
}

.interview-arrangement-dialog__head,
.interview-arrangement-dialog__actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
  padding: 28rpx 32rpx;
}

.interview-arrangement-dialog__title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-section-size);
  font-weight: 800;
  line-height: var(--ny-font-section-line);
}

.interview-arrangement-dialog__close {
  margin: 0;
  border: 0;
  background: transparent;
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-secondary-size);
  line-height: var(--ny-font-secondary-line);
  padding: 0;
}

.interview-arrangement-dialog__close::after {
  border: 0;
}

.interview-arrangement-dialog__body {
  min-height: 0;
  flex: 1;
  border-top: 1rpx solid var(--ny-color-border);
  padding: 12rpx 32rpx;
}

.interview-arrangement-dialog__field {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  padding: 20rpx 0;
}

.interview-arrangement-dialog__label {
  color: var(--ny-color-title);
  font-size: var(--ny-font-secondary-size);
  font-weight: 700;
  line-height: var(--ny-font-secondary-line);
}

.interview-arrangement-dialog__value {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-body-size);
  line-height: var(--ny-font-body-line);
  white-space: pre-wrap;
  word-break: break-all;
}

.interview-arrangement-dialog__actions {
  border-top: 1rpx solid var(--ny-color-border);
  padding-bottom: calc(28rpx + env(safe-area-inset-bottom));
}

.interview-arrangement-dialog__actions .ny-primary-button,
.interview-arrangement-dialog__actions .ny-plain-button {
  flex: 1;
}

.interview-arrangement-dialog__reject {
  color: var(--ny-color-error);
}
</style>
