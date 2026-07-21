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
import { getRecordData } from '@/adapters/application-adapter';
import { getMessages, loadMessagesWithState, readAllMessages, readMessage } from '@/adapters/message-adapter';
import { navigateMessage } from '@/adapters/mp-navigation';
import { useLargeText } from '@/composables/useLargeText';
import { useRuntimeMock } from '@/composables/useRuntimeMock';
import { getApplicationDetailUrl, recordTabs, type RecordTab } from './record-view';
import { useRecordCenterController } from './useRecordCenterController';

const activeTab = ref<RecordTab>('投递');
const tabs = recordTabs;
const contactOpen = ref(false);
const messageOpen = ref(false);
const messageData = ref(getMessages());
const messageNotice = ref('');
const { largeTextEnabled } = useLargeText();
const {
  recordData,
  recordNotice,
  dateRange,
  recordLoading,
  applicationLoadingMore,
  applicationLoadMoreFailed,
  applicationPagination,
  interviewLoadingMore,
  interviewLoadMoreFailed,
  interviewPagination,
  interviewGroups,
  activeScene,
  refreshRecordData,
  updateDateRange,
  loadMoreApplicationRecords,
  loadMoreInterviewRecords,
} = useRecordCenterController(activeTab);
const unreadCount = computed(() => messageData.value.items.filter((item) => item.unread).length);
const { runtimeState, runtimeMockVisible, runtimeCopy, setRuntimeState, showLoading } = useRuntimeMock(recordData.value.applicationScene.runtimeCopy, {
  getEmpty: () => activeScene.value.items.length === 0
});

onShow(async () => {
  recordData.value = getRecordData();
  await refreshMessages();
  await refreshRecords();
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
  void refreshRecords();
}

async function refreshRecords() {
  showLoading();
  const result = await refreshRecordData();
  setRuntimeState(result.source === 'api' ? 'ready' : 'error');
}

async function applyDateRange(range: { startDate?: string; endDate?: string }) {
  showLoading();
  const result = await updateDateRange(range);
  setRuntimeState(result.source === 'api' ? 'ready' : 'error');
}

async function refreshMessages() {
  messageNotice.value = '';
  const messageResult = await loadMessagesWithState();
  if (messageResult.source === 'api') {
    messageData.value = messageResult.data;
  } else {
    messageNotice.value = messageResult.notice ?? '消息暂时加载失败，请稍后重试。';
  }
}

async function openStationMessage(item: (typeof messageData.value.items)[number]) {
  const nextState = await readMessage(item.id, messageData.value);
  if (nextState) messageData.value = { ...messageData.value, ...nextState };

  messageOpen.value = false;
  navigateMessage(item);
}

async function markAllRead() {
  const nextState = await readAllMessages(messageData.value);
  if (nextState) messageData.value = { ...messageData.value, ...nextState };
}
</script>

<template>
  <view class="ny-page records-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <RecordTabs :active-tab="activeTab" :tabs="tabs" @change="(tab) => activeTab = tab" />
    <RecordDateFilter :range="dateRange" @change="applyDateRange" />

    <RuntimeMockPanel class="records-page__runtime-panel" :visible="runtimeMockVisible" :value="runtimeState" label="记录列表" @change="setRuntimeState" />

    <RecordNotice
      v-if="messageNotice"
      action-text="重试消息"
      :lines="[messageNotice, '消息暂未同步成功，请稍后重试。']"
      @action="refreshMessages"
    />

    <RecordNotice
      v-if="recordLoading"
      :lines="['正在同步投递和面试进展，请稍候。', '同步完成后会更新投递记录和面试 tab。']"
    />
    <RecordNotice
      v-else-if="recordNotice"
      action-text="重试刷新"
      :lines="[recordNotice, '请稍后重试刷新。']"
      @action="refreshRecords"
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
        <text class="records-page__empty-meta">企业发起邀约后，这里会展示面试状态与安排。</text>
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
      <button v-else-if="applicationLoadMoreFailed" class="ny-plain-button" aria-label="重新加载更多投递记录" @tap="loadMoreApplicationRecords">重新加载更多投递记录</button>
      <text v-else-if="!applicationPagination.hasMore">已加载全部投递记录</text>
    </view>

    <view v-if="activeTab === '面试' && !recordLoading" class="records-page__load-more" role="status" aria-live="polite">
      <text v-if="interviewLoadingMore">正在加载更多面试记录</text>
      <button v-else-if="interviewLoadMoreFailed" class="ny-plain-button" aria-label="重新加载更多面试记录" @tap="loadMoreInterviewRecords">重新加载更多面试记录</button>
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
