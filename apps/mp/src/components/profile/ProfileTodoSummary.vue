<script setup lang="ts">
import StatusBadge from '@/components/StatusBadge.vue';
import type { ProfileTodoSummary, ProfileTodoSummaryItem } from '@/types/models';

defineProps<{
  summary: ProfileTodoSummary;
}>();

defineEmits<{
  itemTap: [item: ProfileTodoSummaryItem];
}>();
</script>

<template>
  <view class="profile-todo-summary ny-card">
    <view class="profile-todo-summary__head">
      <view class="profile-todo-summary__copy">
        <text class="profile-todo-summary__title">{{ summary.title }}</text>
        <text class="profile-todo-summary__desc">{{ summary.description }}</text>
      </view>
    </view>
    <text v-if="summary.notice" class="profile-todo-summary__notice">{{ summary.notice }}</text>
    <view class="profile-todo-summary__grid">
      <view
        v-for="item in summary.items"
        :key="item.id"
        class="profile-todo-summary__item"
        role="button"
        tabindex="0"
        :aria-label="`${item.title}，${item.value}，${item.actionText}`"
        @tap="$emit('itemTap', item)"
      >
        <view class="profile-todo-summary__item-head">
          <text class="profile-todo-summary__item-title">{{ item.title }}</text>
          <StatusBadge :text="item.value" :tone="item.tone" />
        </view>
        <text class="profile-todo-summary__item-desc">{{ item.description }}</text>
        <text class="profile-todo-summary__action">{{ item.actionText }}</text>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.profile-todo-summary {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  padding: 32rpx;
}

.profile-todo-summary__head,
.profile-todo-summary__item-head {
  display: flex;
  min-width: 0;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20rpx;
}

.profile-todo-summary__copy {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 8rpx;
}

.profile-todo-summary__title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-section-size);
  font-weight: 900;
  line-height: var(--ny-font-section-line);
}

.profile-todo-summary__desc,
.profile-todo-summary__notice,
.profile-todo-summary__item-desc {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.profile-todo-summary__notice {
  color: var(--ny-color-warning);
  font-weight: 700;
}

.profile-todo-summary__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16rpx;
}

.profile-todo-summary__item {
  display: flex;
  min-width: 0;
  min-height: 196rpx;
  flex-direction: column;
  justify-content: space-between;
  gap: 12rpx;
  border: 1rpx solid var(--ny-color-border);
  border-radius: var(--ny-radius-card);
  background: var(--ny-color-surface);
  padding: 20rpx;
}

.profile-todo-summary__item-title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-body-size);
  font-weight: 800;
  line-height: var(--ny-font-body-line);
}

.profile-todo-summary__action {
  color: var(--ny-color-primary);
  font-size: var(--ny-font-assist-size);
  font-weight: 900;
  line-height: var(--ny-font-assist-line);
}

:global(.ny-large-text.profile-page) .profile-todo-summary {
  border-radius: 40rpx;
  padding: 40rpx 32rpx;
}

:global(.ny-large-text.profile-page) .profile-todo-summary__grid {
  grid-template-columns: 1fr;
}

:global(.ny-large-text.profile-page) .profile-todo-summary__item {
  min-height: 180rpx;
  padding: 28rpx;
}

:global(.ny-large-text.profile-page) .profile-todo-summary__item-head {
  align-items: flex-start;
  flex-direction: column;
}
</style>
