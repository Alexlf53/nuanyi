<script setup lang="ts">
import { computed, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import BottomActionBar from '@/components/BottomActionBar.vue';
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
const canRespond = computed(() => interview.value?.status === 'pending_confirmation');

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
      <BottomActionBar
        v-if="canRespond"
        aria-label="面试安排操作"
        layout="row"
        primary-text="接受面试"
        secondary-text="拒绝面试"
        :primary-disabled="Boolean(submittingAction)"
        :secondary-disabled="Boolean(submittingAction)"
        @primary="submit('accept')"
        @secondary="submit('reject')"
      />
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

.bottom-action-bar :deep(.bottom-action-bar__secondary) {
  color: var(--ny-color-error);
}
</style>
