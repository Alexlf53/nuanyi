<script setup lang="ts">
import { computed, ref } from 'vue';
import StatusBadge from '@/components/StatusBadge.vue';
import type { MessageItem } from '@/types/models';

const props = defineProps<{
  open: boolean;
  messages: MessageItem[];
}>();

const emit = defineEmits<{
  close: [];
  markAllRead: [];
  openMessage: [message: MessageItem];
}>();

const tabs = ['全部', '投递进度', '面试通知', '系统通知'];
const activeTab = ref<(typeof tabs)[number]>('全部');
const visibleMessages = computed(() => {
  if (activeTab.value === '全部') {
    return props.messages;
  }

  return props.messages.filter((item) => item.type === activeTab.value);
});
</script>

<template>
  <view v-if="open" class="message-panel">
    <view class="message-panel__mask" aria-hidden="true" @tap="emit('close')" />
    <view class="message-panel__sheet" role="dialog" aria-label="消息面板">
      <view class="message-panel__header">
        <text class="message-panel__title">消息</text>
        <button class="message-panel__close" aria-label="关闭消息面板" @tap="emit('close')">×</button>
      </view>
      <scroll-view class="message-panel__tabs" scroll-x>
      <text v-for="tab in tabs" :key="tab" class="message-panel__tab" :class="{ 'is-active': tab === activeTab }" role="tab" tabindex="0" :aria-label="`${tab}${tab === activeTab ? '，已选中' : ''}`" @tap="activeTab = tab">{{ tab }}</text>
      </scroll-view>
      <view class="message-panel__list">
        <view v-for="item in visibleMessages" :key="item.id" class="message-panel__item" role="button" :aria-label="`${item.title}，${item.interviewStatusView ? '查看面试安排' : '查看相关进度'}`" @tap="emit('openMessage', item)">
          <view class="message-panel__item-head">
            <view class="message-panel__title-row">
              <text v-if="item.unread" class="message-panel__dot" aria-label="未读消息" />
              <text class="message-panel__item-title">{{ item.title }}</text>
              <StatusBadge v-if="item.interviewStatusView" :text="item.interviewStatusView.label" :tone="item.interviewStatusView.tone" />
            </view>
            <text class="message-panel__time">{{ item.createdAt }}</text>
          </view>
          <text class="message-panel__summary">{{ item.summary }}</text>
          <text v-if="item.body" class="message-panel__summary">{{ item.body }}</text>
          <text v-if="item.interviewStatusView" class="message-panel__status-copy">{{ item.interviewStatusView.description }}</text>
          <text class="message-panel__related">{{ item.type }} · {{ item.relatedObjectText }}{{ item.interviewStatusView ? ' · 点开查看面试安排' : '' }}</text>
        </view>
      </view>
      <button class="message-panel__read ny-plain-button" aria-label="全部标记为已读" @tap="emit('markAllRead')">全部已读</button>
    </view>
  </view>
</template>

<style scoped lang="scss">
.message-panel {
  position: fixed;
  z-index: 40;
  inset: 0;
}

.message-panel__mask {
  position: absolute;
  inset: 0;
  background: rgba(26, 26, 26, 0.48);
}

.message-panel__sheet {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  max-height: 78vh;
  padding: 32rpx 32rpx calc(32rpx + env(safe-area-inset-bottom));
  border-radius: var(--ny-radius-panel) var(--ny-radius-panel) 0 0;
  background: var(--ny-color-card-bg);
}

.message-panel__header,
.message-panel__item-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
}

.message-panel__title {
  color: var(--ny-color-title);
  font-size: 36rpx;
  font-weight: 900;
  line-height: 52rpx;
}

.message-panel__close {
  width: 88rpx;
  height: 88rpx;
  color: var(--ny-color-text-secondary);
  font-size: 44rpx;
}

.message-panel__tabs {
  margin: 8rpx 0 20rpx;
  white-space: nowrap;
}

.message-panel__tab {
  display: inline-flex;
  margin-right: 32rpx;
  color: var(--ny-color-text-muted);
  font-size: 28rpx;
  font-weight: 600;
  line-height: 44rpx;
}

.message-panel__tab.is-active {
  color: var(--ny-color-title);
  font-weight: 900;
}

.message-panel__list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.message-panel__item {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
  border-bottom: 1rpx solid var(--ny-color-border);
  padding: 18rpx 0;
}

.message-panel__title-row {
  display: flex;
  min-width: 0;
  align-items: center;
  flex-wrap: wrap;
  gap: 10rpx;
}

.message-panel__dot {
  width: 14rpx;
  height: 14rpx;
  flex-shrink: 0;
  border-radius: var(--ny-radius-pill);
  background: var(--ny-color-error);
}

.message-panel__item-title {
  color: var(--ny-color-title);
  font-size: 30rpx;
  font-weight: 800;
  line-height: 44rpx;
}

.message-panel__time,
.message-panel__related {
  flex-shrink: 0;
  color: var(--ny-color-text-muted);
  font-size: 24rpx;
  line-height: 36rpx;
}

.message-panel__summary {
  color: var(--ny-color-text-secondary);
  font-size: 28rpx;
  line-height: 42rpx;
}

.message-panel__status-copy {
  color: var(--ny-color-text-primary);
  font-size: 28rpx;
  line-height: 42rpx;
}

.message-panel__read {
  margin-top: 24rpx;
}
</style>
