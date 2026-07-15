<script setup lang="ts">
import { computed, ref } from 'vue';
import { onReachBottom, onShow } from '@dcloudio/uni-app';
import RuntimeMockPanel from '@/components/RuntimeMockPanel.vue';
import RuntimeState from '@/components/RuntimeState.vue';
import StatusBadge from '@/components/StatusBadge.vue';
import { getInitialMessageState, loadMessagesWithState, readAllMessages, readMessage } from '@/adapters/message-adapter';
import { navigateMessage, showMockToast } from '@/adapters/mp-navigation';
import { useLargeText } from '@/composables/useLargeText';
import { useRuntimeMock } from '@/composables/useRuntimeMock';
import type { MessageItem } from '@/types/models';

const messageData = ref(getInitialMessageState());
const messageNotice = ref('');
const messageLoading = ref(false);
const messageLoadingMore = ref(false);
const messageLoadMoreNotice = ref('');
const tabs = ['全部', '投递进度', '面试通知', '系统通知'] as const;
const activeTab = ref<(typeof tabs)[number]>('全部');
const { largeTextEnabled } = useLargeText();
const visibleMessages = computed<MessageItem[]>(() => {
  if (activeTab.value === '全部') {
    return messageData.value.items;
  }

  return messageData.value.items.filter((item) => item.type === activeTab.value);
});
const canLoadMoreMessages = computed(() => (
  messageData.value.pagination.supported
  && messageData.value.pagination.hasMore
  && Boolean(messageData.value.pagination.nextCursor || messageData.value.pagination.nextPage)
));
const { runtimeState, runtimeMockVisible, runtimeCopy, setRuntimeState, showLoading } = useRuntimeMock(messageData.value.runtimeCopy, {
  getEmpty: () => visibleMessages.value.length === 0
});

onShow(async () => {
  await refreshMessages();
});

onReachBottom(() => {
  void loadMoreMessages();
});

function selectTab(tab: (typeof tabs)[number]) {
  activeTab.value = tab;
  if (tab !== '全部') {
    showMockToast(`${tab}分类筛选已切换`);
  }
}

function handleRuntimeAction() {
  showLoading();
  showMockToast('正在重新加载消息');
  void refreshMessages();
}

async function refreshMessages() {
  messageLoading.value = true;
  messageLoadMoreNotice.value = '';
  showLoading();
  const result = await loadMessagesWithState({ limit: messageData.value.pagination.limit });
  messageData.value = result.data;
  messageNotice.value = result.notice ?? '';
  setRuntimeState(result.notice ? 'error' : 'ready');
  messageLoading.value = false;
}

async function loadMoreMessages() {
  if (messageLoadingMore.value || messageLoading.value) {
    return;
  }

  if (!messageData.value.pagination.supported) {
    messageLoadMoreNotice.value = '更多消息暂不可加载。';
    return;
  }

  if (!canLoadMoreMessages.value) {
    return;
  }

  messageLoadingMore.value = true;
  messageLoadMoreNotice.value = '';
  const result = await loadMessagesWithState({
    cursor: messageData.value.pagination.nextCursor,
    page: messageData.value.pagination.nextCursor ? undefined : messageData.value.pagination.nextPage,
    limit: messageData.value.pagination.limit,
    pageSize: messageData.value.pagination.pageSize ?? messageData.value.pagination.limit,
    appendItems: messageData.value.items,
  });
  messageData.value = result.data;
  messageLoadMoreNotice.value = result.notice ?? '';
  messageLoadingMore.value = false;
}

async function openMessage(item: MessageItem) {
  try {
    messageData.value = await readMessage(item.id, messageData.value);
  } catch (error) {
    showMockToast(error instanceof Error ? error.message : '消息状态更新失败');
  }

  navigateMessage(item);
}

async function markAllRead() {
  try {
    messageData.value = await readAllMessages(messageData.value);
    uni.showToast({ title: '已全部标记为已读', icon: 'none' });
  } catch (error) {
    uni.showToast({ title: error instanceof Error ? error.message : '消息状态更新失败', icon: 'none' });
  }
}
</script>

<template>
  <view class="ny-page messages-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <scroll-view class="messages-page__tabs" scroll-x>
      <text v-for="tab in tabs" :key="tab" class="messages-page__tab" :class="{ 'is-active': tab === activeTab }" role="tab" tabindex="0" :aria-label="`${tab}${tab === activeTab ? '，已选中' : ''}`" @tap="selectTab(tab)">{{ tab }}</text>
    </scroll-view>

    <RuntimeMockPanel class="messages-page__runtime-panel" :visible="runtimeMockVisible" :value="runtimeState" label="消息列表" @change="setRuntimeState" />

    <view v-if="messageLoading" class="messages-page__notice ny-card">
      <text>正在同步消息，请稍候。</text>
    </view>
    <view v-else-if="messageNotice" class="messages-page__notice ny-card">
      <text>{{ messageNotice }}</text>
      <button class="ny-plain-button messages-page__notice-action" aria-label="重试刷新消息" @tap="refreshMessages">重试刷新</button>
    </view>

    <RuntimeState v-if="runtimeCopy" :copy="runtimeCopy" @action="handleRuntimeAction" />

    <view v-else class="messages-page__list">
      <view v-for="item in visibleMessages" :key="item.id" class="messages-page__item ny-card" role="button" :aria-label="`${item.title}，查看相关对象`" @tap="openMessage(item)">
        <view class="messages-page__head">
          <view class="messages-page__title-row">
            <text v-if="item.unread" class="messages-page__dot" />
            <text class="messages-page__title">{{ item.title }}</text>
            <StatusBadge v-if="item.interviewStatusView" :text="item.interviewStatusView.label" :tone="item.interviewStatusView.tone" />
          </view>
          <text class="messages-page__time">{{ item.createdAt }}</text>
        </view>
        <text class="messages-page__summary">{{ item.summary }}</text>
        <text v-if="item.interviewStatusView" class="messages-page__status-copy">{{ item.interviewStatusView.description }}</text>
        <text class="messages-page__related">{{ item.type }} · {{ item.relatedObjectText }}{{ item.interviewStatusView ? ' · 点开查看面试安排' : '' }}</text>
      </view>
    </view>
    <button v-if="canLoadMoreMessages" class="messages-page__load-more ny-plain-button" aria-label="继续加载消息" :disabled="messageLoadingMore" @tap="loadMoreMessages">
      {{ messageLoadingMore ? '正在加载' : '继续加载消息' }}
    </button>
    <view v-else-if="messageLoadMoreNotice" class="messages-page__notice ny-card">
      <text>{{ messageLoadMoreNotice }}</text>
    </view>
    <button class="messages-page__read ny-plain-button" aria-label="全部标记为已读" @tap="markAllRead">全部已读</button>
  </view>
</template>

<style scoped lang="scss">
.messages-page {
  padding: 20rpx var(--ny-page-padding-x) 0;
}

.messages-page__tabs {
  margin-bottom: 20rpx;
  white-space: nowrap;
}

.messages-page__tab {
  display: inline-flex;
  margin-right: 40rpx;
  color: var(--ny-color-text-muted);
  font-size: var(--ny-font-secondary-size);
  font-weight: 700;
  line-height: 56rpx;
}

.messages-page__tab.is-active {
  color: var(--ny-color-title);
  font-weight: 900;
}

.messages-page__runtime-panel {
  margin-bottom: 20rpx;
}

.messages-page__notice {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  margin-bottom: 20rpx;
  padding: 24rpx;
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.messages-page__notice-action {
  align-self: flex-start;
  padding: 0 24rpx;
}

.messages-page__list {
  display: flex;
  flex-direction: column;
  gap: var(--ny-space-3);
}

.messages-page__item {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
  padding: 28rpx;
}

.messages-page__head,
.messages-page__title-row {
  display: flex;
  align-items: flex-start;
  gap: 16rpx;
}

.messages-page__head {
  flex-direction: column;
}

.messages-page__title-row {
  flex: 1;
  min-width: 0;
  flex-wrap: wrap;
  justify-content: flex-start;
}

.messages-page__dot {
  width: 14rpx;
  height: 14rpx;
  flex-shrink: 0;
  border-radius: var(--ny-radius-pill);
  background: var(--ny-color-error);
}

.messages-page__title {
  min-width: 0;
  color: var(--ny-color-title);
  font-size: var(--ny-font-body-size);
  font-weight: 900;
  line-height: var(--ny-font-body-line);
}

.messages-page__summary,
.messages-page__status-copy,
.messages-page__related,
.messages-page__time {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.messages-page__time,
.messages-page__related {
  color: var(--ny-color-text-muted);
}

.messages-page__status-copy {
  color: var(--ny-color-text-primary);
}

.messages-page__read {
  margin-top: 24rpx;
}

.messages-page__load-more {
  margin-top: 24rpx;
}

.ny-large-text.messages-page .messages-page__tabs {
  margin-bottom: 32rpx;
}

.ny-large-text.messages-page .messages-page__tab {
  margin-right: 56rpx;
  line-height: 92rpx;
}

.ny-large-text.messages-page .messages-page__item {
  gap: 28rpx;
  padding: 44rpx 36rpx;
}

.ny-large-text.messages-page .messages-page__title-row,
.ny-large-text.messages-page .messages-page__head {
  align-items: flex-start;
  flex-direction: column;
}
</style>
