<script setup lang="ts">
import { computed, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { InterviewStatus } from '@nuanyi/shared-kernel';
import RuntimeState from '@/components/RuntimeState.vue';
import { loadApplicationDetailWithState } from '@/adapters/application-adapter';
import { acceptInterviewInvitation, rejectInterviewInvitation } from '@/adapters/interview-adapter';
import { useLargeText } from '@/composables/useLargeText';
import type { ApplicationRecord, RuntimeStateCopy } from '@/types/models';

type InterviewAction = 'accept' | 'reject';

const applicationId = ref<string>();
const application = ref<ApplicationRecord>();
const loading = ref(true);
const error = ref('');
const submittingAction = ref<InterviewAction | ''>('');
const { largeTextEnabled } = useLargeText();

const loadingCopy: RuntimeStateCopy = {
  state: 'loading',
  title: '正在加载面试安排',
  description: '正在读取这次投递关联的面试信息，请稍候。',
};

const interview = computed(() => application.value?.interview);
const canRespond = computed(() => interview.value?.statusView.canRespond);
const responseStatus = computed(() => {
  const current = interview.value;
  return current?.status === InterviewStatus.Accepted || current?.status === InterviewStatus.Rejected
    ? current.statusView.label
    : '';
});

onLoad((query) => {
  applicationId.value = typeof query?.id === 'string' ? query.id : undefined;
  void refresh();
});

async function refresh() {
  loading.value = true;
  error.value = '';
  const result = await loadApplicationDetailWithState(applicationId.value);
  application.value = result.data;
  loading.value = false;
  error.value = result.source === 'error' ? result.notice : '';
}

async function submit(action: InterviewAction) {
  const currentInterview = interview.value;
  submittingAction.value = action;
  const result = action === 'accept'
    ? await acceptInterviewInvitation(application.value?.id, currentInterview?.interviewId)
    : await rejectInterviewInvitation(application.value?.id, currentInterview?.interviewId);
  submittingAction.value = '';

  uni.showToast({ title: result.message, icon: 'none' });
  if (result.source === 'api') {
    uni.navigateBack();
  }
}
</script>

<template>
  <view class="interview-arrangement-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <RuntimeState v-if="loading" :copy="loadingCopy" />
    <RuntimeState
      v-else-if="error"
      :copy="{ state: 'error', title: '面试安排暂不可用', description: error, actionText: '重试' }"
      @action="refresh"
    />
    <template v-else-if="application && interview">
      <view class="interview-arrangement-page__card ny-card">
        <view class="interview-arrangement-page__field">
          <text class="interview-arrangement-page__label">公司名称</text>
          <text class="interview-arrangement-page__value">{{ application.job.companyName }}</text>
        </view>
        <view v-if="interview.time" class="interview-arrangement-page__field">
          <text class="interview-arrangement-page__label">面试时间</text>
          <text class="interview-arrangement-page__value">{{ interview.time }}</text>
        </view>
        <view v-if="interview.method" class="interview-arrangement-page__field">
          <text class="interview-arrangement-page__label">面试方式</text>
          <text class="interview-arrangement-page__value">{{ interview.method }}</text>
        </view>
        <view v-if="interview.method === '现场面试' && interview.interviewLocation" class="interview-arrangement-page__field">
          <text class="interview-arrangement-page__label">面试地点</text>
          <text class="interview-arrangement-page__value">{{ interview.interviewLocation }}</text>
        </view>
        <view v-if="interview.method === '线上面试' && interview.interviewLink" class="interview-arrangement-page__field">
          <text class="interview-arrangement-page__label">面试链接</text>
          <text class="interview-arrangement-page__value">{{ interview.interviewLink }}</text>
        </view>
        <view v-if="interview.contactName" class="interview-arrangement-page__field">
          <text class="interview-arrangement-page__label">联系人</text>
          <text class="interview-arrangement-page__value">{{ interview.contactName }}</text>
        </view>
        <view v-if="interview.contactMobile" class="interview-arrangement-page__field">
          <text class="interview-arrangement-page__label">联系电话</text>
          <text class="interview-arrangement-page__value">{{ interview.contactMobile }}</text>
        </view>
        <view v-if="interview.remark" class="interview-arrangement-page__field">
          <text class="interview-arrangement-page__label">备注</text>
          <text class="interview-arrangement-page__value">{{ interview.remark }}</text>
        </view>
      </view>
      <view v-if="canRespond" class="interview-arrangement-page__actions" aria-label="面试安排操作">
        <button
          class="interview-arrangement-page__reject"
          :disabled="Boolean(submittingAction)"
          @tap="submit('reject')"
        >{{ submittingAction === 'reject' ? '正在拒绝...' : '拒绝面试' }}</button>
        <button
          class="interview-arrangement-page__accept"
          :disabled="Boolean(submittingAction)"
          @tap="submit('accept')"
        >{{ submittingAction === 'accept' ? '正在接受...' : '接受面试' }}</button>
      </view>
      <view v-else-if="responseStatus" class="interview-arrangement-page__response-status" role="status">{{ responseStatus }}</view>
    </template>
  </view>
</template>

<style scoped lang="scss">
.interview-arrangement-page {
  min-height: 100vh;
  padding: 20rpx var(--ny-page-padding-x) 220rpx;
}

.interview-arrangement-page__card {
  display: flex;
  flex-direction: column;
  padding: 8rpx 32rpx;
}

.interview-arrangement-page__field {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  padding: 24rpx 0;
}

.interview-arrangement-page__field + .interview-arrangement-page__field {
  border-top: 1rpx solid var(--ny-color-border);
}

.interview-arrangement-page__label {
  color: var(--ny-color-title);
  font-size: var(--ny-font-secondary-size);
  font-weight: 700;
  line-height: var(--ny-font-secondary-line);
}

.interview-arrangement-page__value {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-body-size);
  line-height: var(--ny-font-body-line);
  white-space: pre-wrap;
  word-break: break-all;
}

.interview-arrangement-page__actions {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 20;
  display: grid;
  grid-template-columns: 30% 1fr;
  align-items: center;
  gap: 18rpx;
  min-height: 140rpx;
  background: var(--ny-color-card-bg);
  box-shadow: 0 -6rpx 18rpx rgba(15, 23, 42, 0.06);
  padding: 12rpx var(--ny-page-padding-x) calc(12rpx + env(safe-area-inset-bottom));
}

.interview-arrangement-page__response-status {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 20;
  display: flex;
  min-height: 112rpx;
  align-items: center;
  justify-content: center;
  background: var(--ny-color-card-bg);
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-body-size);
  font-weight: 800;
  padding: 12rpx var(--ny-page-padding-x) calc(12rpx + env(safe-area-inset-bottom));
}

.interview-arrangement-page__reject,
.interview-arrangement-page__accept {
  display: flex;
  width: 100%;
  min-height: 88rpx;
  align-items: center;
  justify-content: center;
  border-radius: 22rpx;
  font-size: var(--ny-font-body-size);
  font-weight: 800;
  line-height: var(--ny-font-body-line);
  padding: 0;
}

.interview-arrangement-page__reject {
  border: 0;
  background: #f1f2f3;
  color: var(--ny-color-error);
}

.interview-arrangement-page__accept {
  border: 0;
  background: var(--ny-color-primary);
  color: #ffffff;
}

.interview-arrangement-page__reject::after,
.interview-arrangement-page__accept::after {
  border: 0;
}
</style>
