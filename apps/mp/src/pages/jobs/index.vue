<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import { onHide, onLoad, onPullDownRefresh, onReachBottom, onShow } from '@dcloudio/uni-app';
import ContactQrModal from '@/components/ContactQrModal.vue';
import JobHomeFilters from '@/components/jobs/JobHomeFilters.vue';
import JobListSection from '@/components/jobs/JobListSection.vue';
import MessageFab from '@/components/MessageFab.vue';
import MessagePanel from '@/components/MessagePanel.vue';
import RuntimeMockPanel from '@/components/RuntimeMockPanel.vue';
import { getMessages, loadMessagesWithState, readAllMessages, readMessage } from '@/adapters/message-adapter';
import { JOB_LIST_PAGE_SIZE, getJobHomeData, loadJobHomePageData } from '@/adapters/job-adapter';
import { showMockToast } from '@/adapters/mp-navigation';
import { useLargeText } from '@/composables/useLargeText';
import { useRuntimeMock } from '@/composables/useRuntimeMock';

const homeData = ref(getJobHomeData());
const contactOpen = ref(false);
const messageOpen = ref(false);
const messageData = ref(getMessages());
const hasLoadedOnce = ref(false);
const hasShownOnce = ref(false);
const isRefreshing = ref(false);
const isLoadingMore = ref(false);
const loadMoreFailed = ref(false);
const refreshFeedbackState = ref<'idle' | 'loading' | 'updated'>('idle');
const jobListRequestVersion = ref(0);
let refreshFeedbackTimer: ReturnType<typeof setTimeout> | undefined;
const { largeTextEnabled } = useLargeText();
const unreadCount = computed(() => messageData.value.items.filter((item) => item.unread).length);
const { runtimeState, runtimeMockVisible, runtimeCopy, setRuntimeState, showLoading } = useRuntimeMock(homeData.value.jobListScene.runtimeCopy, {
  getEmpty: () => homeData.value.jobListScene.items.length === 0
});

onLoad(() => {
  void refreshMessages();
  void refreshJobs({ source: 'initial' });
});

onShow(() => {
  if (!hasShownOnce.value) {
    hasShownOnce.value = true;
    return;
  }

  if (!hasLoadedOnce.value) {
    return;
  }

  void refreshJobs({ source: 'show' });
});

onPullDownRefresh(() => {
  void refreshJobs({ source: 'pull-down' });
});

onReachBottom(() => {
  void loadMoreJobs();
});

onBeforeUnmount(() => {
  clearRefreshFeedbackTimer();
});

onHide(() => {
  clearRefreshFeedbackTimer();
  refreshFeedbackState.value = 'idle';
});

function clearRefreshFeedbackTimer() {
  if (refreshFeedbackTimer) {
    clearTimeout(refreshFeedbackTimer);
    refreshFeedbackTimer = undefined;
  }
}

function showUpdatedRefreshFeedback() {
  clearRefreshFeedbackTimer();
  refreshFeedbackState.value = 'updated';
  refreshFeedbackTimer = setTimeout(() => {
    refreshFeedbackState.value = 'idle';
    refreshFeedbackTimer = undefined;
  }, 1000);
}

async function refreshJobs(options: { source: 'initial' | 'show' | 'pull-down' | 'retry' }) {
  if (isRefreshing.value) {
    if (options.source === 'pull-down') {
      uni.stopPullDownRefresh();
    }
    return;
  }

  isRefreshing.value = true;
  isLoadingMore.value = false;
  loadMoreFailed.value = false;
  const requestVersion = jobListRequestVersion.value + 1;
  jobListRequestVersion.value = requestVersion;

  if (options.source === 'pull-down') {
    clearRefreshFeedbackTimer();
    refreshFeedbackState.value = 'loading';
  } else {
    refreshFeedbackState.value = 'idle';
  }

  if (options.source === 'initial' || options.source === 'retry') {
    showLoading();
  }

  try {
    const nextHomeData = await loadJobHomePageData({ page: 1, pageSize: JOB_LIST_PAGE_SIZE });
    if (requestVersion !== jobListRequestVersion.value) {
      return;
    }

    homeData.value = nextHomeData;
    hasLoadedOnce.value = true;
    setRuntimeState('ready');
    if (options.source === 'pull-down') {
      showUpdatedRefreshFeedback();
    }
  } catch {
    if (requestVersion !== jobListRequestVersion.value) {
      return;
    }

    refreshFeedbackState.value = 'idle';
    setRuntimeState('error');
  } finally {
    if (options.source === 'pull-down') {
      uni.stopPullDownRefresh();
    }

    if (requestVersion === jobListRequestVersion.value) {
      isRefreshing.value = false;
    }
  }
}

async function loadMoreJobs() {
  if (isRefreshing.value || isLoadingMore.value || runtimeState.value !== 'ready' || !homeData.value.hasMore) {
    return;
  }

  isLoadingMore.value = true;
  loadMoreFailed.value = false;
  const requestVersion = jobListRequestVersion.value;

  try {
    const nextPageData = await loadJobHomePageData({
      page: homeData.value.page + 1,
      pageSize: JOB_LIST_PAGE_SIZE
    });
    if (requestVersion !== jobListRequestVersion.value) {
      return;
    }

    homeData.value = {
      ...nextPageData,
      jobListScene: {
        ...nextPageData.jobListScene,
        items: [...homeData.value.jobListScene.items, ...nextPageData.jobListScene.items]
      }
    };
  } catch {
    if (requestVersion !== jobListRequestVersion.value) {
      return;
    }

    loadMoreFailed.value = true;
    showMockToast('更多职位加载失败，请稍后重试');
  } finally {
    if (requestVersion === jobListRequestVersion.value) {
      isLoadingMore.value = false;
    }
  }
}

function openJob(jobId: string) {
  uni.navigateTo({ url: `/pages/jobs/detail?id=${jobId}` });
}

function handleRuntimeAction() {
  if (runtimeState.value === 'empty') {
    showMockToast('当前没有符合条件的职位，稍后下拉刷新再试');
    return;
  }

  if (runtimeState.value === 'error') {
    void refreshJobs({ source: 'retry' });
  }
}

function retryLoadMoreJobs() {
  if (!loadMoreFailed.value) {
    return;
  }

  void loadMoreJobs();
}

async function refreshMessages() {
  const result = await loadMessagesWithState();
  messageData.value = result.data;
}

async function openMessage(item: (typeof messageData.value.items)[number]) {
  messageData.value = {
    ...messageData.value,
    items: await readMessage(item.id)
  };

  if (item.mockTarget.type === 'messages') {
    uni.showToast({ title: '暂未找到对应通知对象', icon: 'none' });
    return;
  }

  messageOpen.value = false;
  if (item.mockTarget.type === 'applicationDetail') {
    uni.navigateTo({ url: `/pages/applications/detail?id=${item.mockTarget.applicationId}${item.mockTarget.focus === 'interview' ? '&focus=interview' : ''}` });
    return;
  }
}

async function markAllRead() {
  messageData.value = {
    ...messageData.value,
    items: await readAllMessages()
  };
}
</script>

<template>
  <view class="ny-page jobs-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <JobHomeFilters
      :current-city="homeData.currentCity"
      :selected-filter-count="homeData.selectedFilterCount"
      :selected-quick-filter="homeData.selectedQuickFilter"
      @toast="showMockToast"
    />

    <view
      class="jobs-page__refresh-feedback"
      :class="{
        'is-visible': refreshFeedbackState !== 'idle',
        'is-loading': refreshFeedbackState === 'loading',
        'is-updated': refreshFeedbackState === 'updated'
      }"
    >
      <view v-if="refreshFeedbackState === 'loading'" class="jobs-page__refresh-loading">
        <view class="jobs-page__refresh-spinner" />
      </view>
      <text v-else-if="refreshFeedbackState === 'updated'" class="jobs-page__refresh-text">职位已更新</text>
    </view>

    <text v-if="!runtimeCopy" class="jobs-page__hint">先看岗位要求和工作地点，再决定要不要继续投递。</text>

    <RuntimeMockPanel class="jobs-page__runtime-panel" :visible="runtimeMockVisible" :value="runtimeState" label="职位列表" @change="setRuntimeState" />

    <JobListSection
      :jobs="homeData.jobListScene.items"
      :large="largeTextEnabled"
      :loading-more="isLoadingMore"
      :load-more-failed="loadMoreFailed"
      :runtime-copy="runtimeCopy"
      @job-tap="openJob"
      @load-more-retry="retryLoadMoreJobs"
      @runtime-action="handleRuntimeAction"
    />

    <MessageFab :unread-count="unreadCount" @tap="messageOpen = true" />
    <MessagePanel :open="messageOpen" :messages="messageData.items" @close="messageOpen = false" @mark-all-read="markAllRead" @open-message="openMessage" />
    <ContactQrModal :open="contactOpen" @close="contactOpen = false" />
  </view>
</template>

<style scoped lang="scss">
.jobs-page {
  --jobs-list-gap: var(--ny-space-3);
  --jobs-list-top-gap: 8rpx;

  background: var(--ny-color-page-bg);
}

.jobs-page__refresh-feedback {
  display: flex;
  height: 0;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: var(--ny-color-page-bg);
  transition: height 0.2s ease;
}

.jobs-page__refresh-feedback.is-visible {
  height: 92rpx;
}

.jobs-page__refresh-loading {
  display: flex;
  align-items: center;
  justify-content: center;
}

.jobs-page__refresh-spinner {
  width: 48rpx;
  height: 48rpx;
  border: 5rpx solid rgba(16, 167, 163, 0.2);
  border-top-color: var(--ny-color-primary);
  border-radius: 999rpx;
  animation: jobs-page-refresh-spin 0.8s linear infinite;
}

.jobs-page__refresh-text {
  color: var(--ny-color-primary);
  font-size: var(--ny-font-secondary-size);
  font-weight: 700;
  line-height: var(--ny-font-secondary-line);
}

.jobs-page__hint {
  display: block;
  padding: 0 var(--ny-page-padding-x);
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.jobs-page__runtime-panel {
  margin: 12rpx var(--ny-page-padding-x) 0;
}

:global(.ny-large-text.jobs-page) {
  --jobs-list-top-gap: 12rpx;
}

:global(.ny-large-text.jobs-page) .jobs-page__refresh-feedback.is-visible {
  height: 108rpx;
}

:global(.ny-large-text.jobs-page) .jobs-page__refresh-spinner {
  width: 56rpx;
  height: 56rpx;
}

:global(.ny-large-text.jobs-page) .jobs-page__refresh-text {
  font-size: 32rpx;
  line-height: 46rpx;
}

:global(.ny-large-text.jobs-page) .jobs-page__runtime-panel {
  margin: 16rpx 24rpx 0;
}

@keyframes jobs-page-refresh-spin {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}
</style>
