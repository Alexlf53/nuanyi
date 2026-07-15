<script setup lang="ts">
import { computed, ref } from 'vue';
import { onReachBottom, onShow } from '@dcloudio/uni-app';
import ContactQrModal from '@/components/ContactQrModal.vue';
import MessageFab from '@/components/MessageFab.vue';
import MessagePanel from '@/components/MessagePanel.vue';
import RecordCard from '@/components/records/RecordCard.vue';
import RecordDateFilter from '@/components/records/RecordDateFilter.vue';
import RecordNotice from '@/components/records/RecordNotice.vue';
import RecordTabs from '@/components/records/RecordTabs.vue';
import RuntimeMockPanel from '@/components/RuntimeMockPanel.vue';
import RuntimeState from '@/components/RuntimeState.vue';
import {
  APPLICATION_RECORD_PAGE_SIZE,
  INTERVIEW_RECORD_PAGE_SIZE,
  getRecordData,
  loadInterviewRecordsWithState,
  loadRecordDataWithState,
  type ApplicationRecordPagination,
  type InterviewRecordPagination,
} from '@/adapters/application-adapter';
import { getMessages, loadMessagesWithState, readAllMessages, readMessage } from '@/adapters/message-adapter';
import { navigateMessage, showMockToast } from '@/adapters/mp-navigation';
import { useLargeText } from '@/composables/useLargeText';
import { useRuntimeMock } from '@/composables/useRuntimeMock';
import { getApplicationDetailUrl, recordTabs, type RecordTab } from './record-view';

const activeTab = ref<RecordTab>('投递');
const tabs = recordTabs;
const recordData = ref(getRecordData());
const contactOpen = ref(false);
const messageOpen = ref(false);
const messageData = ref(getMessages());
const messageNotice = ref('');
const recordNotice = ref('');
const recordLoading = ref(false);
const applicationLoadingMore = ref(false);
const applicationLoadMoreFailed = ref(false);
const applicationPagination = ref<ApplicationRecordPagination>({
  page: 1,
  pageSize: APPLICATION_RECORD_PAGE_SIZE,
  totalItems: 0,
  hasMore: false,
});
const interviewLoadingMore = ref(false);
const interviewLoadMoreFailed = ref(false);
const interviewPagination = ref<InterviewRecordPagination>({
  page: 1,
  pageSize: INTERVIEW_RECORD_PAGE_SIZE,
  totalItems: 0,
  hasMore: false,
});
const { largeTextEnabled } = useLargeText();
const unreadCount = computed(() => messageData.value.items.filter((item) => item.unread).length);
const interviewGroups = computed(() => {
  const items = recordData.value.interviewScene.items;

  return [
    { key: 'pending-confirmation', title: '待确认', items: items.filter((item) => item.interview?.status === 'pending_confirmation') },
    { key: 'pending-interview', title: '待面试', items: items.filter((item) => ['accepted', 'pending_interview', 'completed'].includes(item.interview?.status ?? '')) },
    { key: 'passed', title: '通过', items: items.filter((item) => item.interview?.status === 'passed') },
    { key: 'not-passed', title: '未通过', items: items.filter((item) => item.interview?.status === 'not_passed') },
    { key: 'exception', title: '异常', items: items.filter((item) => ['rejected', 'cancelled', 'expired'].includes(item.interview?.status ?? '')) }
  ].filter((group) => group.items.length > 0);
});
const activeScene = computed(() => {
  if (activeTab.value === '全部') {
    return {
      items: [...recordData.value.applicationScene.items, ...recordData.value.interviewScene.items, ...recordData.value.browseScene.items],
      runtimeCopy: recordData.value.applicationScene.runtimeCopy
    };
  }

  if (activeTab.value === '我看过') {
    return recordData.value.browseScene;
  }

  if (activeTab.value === '面试') {
    return recordData.value.interviewScene;
  }

  return recordData.value.applicationScene;
});
const { runtimeState, runtimeMockVisible, runtimeCopy, setRuntimeState, showLoading } = useRuntimeMock(recordData.value.applicationScene.runtimeCopy, {
  getEmpty: () => activeScene.value.items.length === 0
});

onShow(async () => {
  recordData.value = getRecordData();
  await refreshMessages();
  await refreshRecordData();
});

onReachBottom(() => {
  if (activeTab.value === '面试') {
    void loadMoreInterviewRecords();
    return;
  }

  void loadMoreApplicationRecords();
});

function openDetail(applicationId: string, focus?: 'interview') {
  uni.navigateTo({ url: getApplicationDetailUrl(applicationId, focus) });
}

function openJob(jobId: string) {
  uni.navigateTo({ url: `/pages/jobs/detail?id=${jobId}` });
}

function handleRuntimeAction() {
  showLoading();
  showMockToast('正在重新加载面试进展');
  void refreshRecordData();
}

async function refreshMessages() {
  messageNotice.value = '';
  const messageResult = await loadMessagesWithState();
  messageData.value = messageResult.data;
  messageNotice.value = messageResult.notice ?? '';
}

async function refreshRecordData() {
  recordLoading.value = true;
  applicationLoadMoreFailed.value = false;
  interviewLoadMoreFailed.value = false;
  const result = await loadRecordDataWithState({ page: 1, pageSize: APPLICATION_RECORD_PAGE_SIZE, append: false });
  recordData.value = result.data;
  recordNotice.value = result.notice ?? '';
  applicationPagination.value = result.pagination;
  interviewPagination.value = result.interviewPagination;
  recordLoading.value = false;
}

async function loadMoreApplicationRecords() {
  if (
    recordLoading.value
    || applicationLoadingMore.value
    || !applicationPagination.value.hasMore
    || !['全部', '投递'].includes(activeTab.value)
  ) {
    return;
  }

  applicationLoadingMore.value = true;
  applicationLoadMoreFailed.value = false;
  const result = await loadRecordDataWithState({
    page: applicationPagination.value.page + 1,
    pageSize: APPLICATION_RECORD_PAGE_SIZE,
    append: true,
  });
  recordData.value = result.data;

  if (result.source === 'api') {
    applicationPagination.value = result.pagination;
  } else {
    applicationLoadMoreFailed.value = true;
  }

  applicationLoadingMore.value = false;
}

async function loadMoreInterviewRecords() {
  if (recordLoading.value || interviewLoadingMore.value || !interviewPagination.value.hasMore) {
    return;
  }

  interviewLoadingMore.value = true;
  interviewLoadMoreFailed.value = false;
  const result = await loadInterviewRecordsWithState({
    page: interviewPagination.value.page + 1,
    pageSize: INTERVIEW_RECORD_PAGE_SIZE,
    append: true,
  });
  recordData.value = result.data;

  if (result.source === 'api') {
    interviewPagination.value = result.pagination;
  } else {
    interviewLoadMoreFailed.value = true;
  }

  interviewLoadingMore.value = false;
}

async function openStationMessage(item: (typeof messageData.value.items)[number]) {
  messageData.value = await readMessage(item.id);

  messageOpen.value = false;
  navigateMessage(item);
}

async function markAllRead() {
  messageData.value = await readAllMessages();
}
</script>

<template>
  <view class="ny-page records-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <RecordTabs :active-tab="activeTab" :tabs="tabs" @change="(tab) => activeTab = tab" />
    <RecordDateFilter @change="showMockToast('日期筛选暂不可用')" />

    <RuntimeMockPanel class="records-page__runtime-panel" :visible="runtimeMockVisible" :value="runtimeState" label="记录列表" @change="setRuntimeState" />

    <RecordNotice
      v-if="messageNotice"
      action-text="重试消息"
      :lines="[messageNotice, '消息暂未同步成功，当前不会伪造已读或未读状态。']"
      @action="refreshMessages"
    />

    <RecordNotice
      v-if="recordLoading"
      :lines="['正在同步投递和面试进展，请稍候。', '同步完成后会更新投递记录和面试 tab，不会伪造接受或拒绝结果。']"
    />
    <RecordNotice
      v-else-if="recordNotice"
      action-text="重试刷新"
      :lines="[recordNotice, '当前先保留可查看记录，最新进度和关键时间不会被伪造。']"
      @action="refreshRecordData"
    />

    <RuntimeState v-if="runtimeCopy" class="records-page__state" :copy="runtimeCopy" @action="handleRuntimeAction" />

    <view v-else-if="activeTab === '全部'" class="records-page__group" role="list" aria-label="全部记录">
      <text class="records-page__date-title">全部记录</text>
      <RecordCard v-for="item in recordData.applicationScene.items" :key="`all-app-${item.id}`" :item="item" mode="application" @tap="openDetail(item.id)" />
      <RecordCard v-for="item in recordData.interviewScene.items" :key="`all-interview-${item.id}`" :item="item" mode="interview" @tap="openDetail(item.id, 'interview')" />
      <RecordCard v-for="item in recordData.browseScene.items" :key="`all-browse-${item.id}`" :item="item" mode="browse" @tap="openJob(item.job.id)" />
    </view>

    <view v-else-if="activeTab === '我看过'" class="records-page__group" role="list" aria-label="浏览记录">
      <text class="records-page__date-title">今天</text>
      <RecordCard v-for="item in recordData.browseScene.items" :key="item.id" :item="item" mode="browse" @tap="openJob(item.job.id)" />
    </view>

    <view v-else-if="activeTab === '投递'" class="records-page__group" role="list" aria-label="投递记录">
      <text class="records-page__date-title">2026-06</text>
      <RecordCard v-for="item in recordData.applicationScene.items" :key="item.id" :item="item" mode="application" @tap="openDetail(item.id)" />
    </view>

    <view v-else class="records-page__group" role="list" aria-label="面试记录">
      <text class="records-page__date-title">面试进展</text>
      <view v-if="recordData.interviewScene.items.length === 0" class="records-page__empty ny-card" role="status" aria-label="暂无面试安排">
        <text class="records-page__empty-title">暂未收到面试安排</text>
        <text class="records-page__empty-meta">企业发起邀约后，这里会先展示状态与时间，再补方式和地点；不会展示平台线索处理状态。</text>
      </view>
      <view v-for="group in interviewGroups" :key="group.key" class="records-page__interview-group">
        <text class="records-page__date-title">{{ group.title }}</text>
        <RecordCard v-for="item in group.items" :key="item.id" :item="item" mode="interview" @tap="openDetail(item.id, 'interview')" />
      </view>
    </view>

    <view
      v-if="(activeTab === '全部' || activeTab === '投递') && !recordLoading"
      class="records-page__load-more"
      role="status"
      aria-live="polite"
    >
      <text v-if="applicationLoadingMore">正在加载更多投递记录</text>
      <button v-else-if="applicationLoadMoreFailed" class="ny-plain-button" @tap="loadMoreApplicationRecords">重新加载更多投递记录</button>
      <text v-else-if="!applicationPagination.hasMore">已加载全部投递记录</text>
    </view>

    <view v-if="activeTab === '面试' && !recordLoading" class="records-page__load-more" role="status" aria-live="polite">
      <text v-if="interviewLoadingMore">正在加载更多面试记录</text>
      <button v-else-if="interviewLoadMoreFailed" class="ny-plain-button" @tap="loadMoreInterviewRecords">重新加载更多面试记录</button>
      <text v-else-if="!interviewPagination.hasMore">已加载全部面试记录</text>
    </view>

    <MessageFab :unread-count="unreadCount" @tap="messageOpen = true" />
    <MessagePanel :open="messageOpen" :messages="messageData.items" @close="messageOpen = false" @mark-all-read="markAllRead" @open-message="openStationMessage" />
    <ContactQrModal :open="contactOpen" @close="contactOpen = false" />
  </view>
</template>

<style scoped lang="scss">
.records-page {
  padding: 20rpx var(--ny-page-padding-x) 0;
}

.records-page__runtime-panel {
  margin-top: 20rpx;
}

.records-page__state {
  margin-top: 24rpx;
}

.records-page__empty {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  margin-top: 20rpx;
  padding: 24rpx;
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.records-page__group {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  margin-top: 24rpx;
}

.records-page__interview-group {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.records-page__load-more {
  display: flex;
  justify-content: center;
  margin: 32rpx 0 20rpx;
  color: var(--ny-color-text-muted);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.records-page__date-title {
  color: var(--ny-color-text-muted);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.records-page__empty-title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-secondary-size);
  font-weight: 800;
  line-height: var(--ny-font-secondary-line);
}

.records-page__empty-meta {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.ny-large-text.records-page .records-page__group {
  gap: 24rpx;
  margin-top: 28rpx;
}

.ny-large-text.records-page .records-page__empty {
  gap: 20rpx;
  border-radius: 36rpx;
  padding: 36rpx 32rpx;
}

</style>
