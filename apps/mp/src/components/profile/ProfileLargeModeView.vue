<script setup lang="ts">
import { computed } from 'vue';
import EntityAvatar from '@/components/EntityAvatar.vue';
import ProfileCertificationEntry from '@/components/profile/ProfileCertificationEntry.vue';
import ProfileLargeTextSwitch from '@/components/profile/ProfileLargeTextSwitch.vue';
import ProfileTodoSummary from '@/components/profile/ProfileTodoSummary.vue';
import StatusBadge from '@/components/StatusBadge.vue';
import type { MockNavigationTarget, ProfileAction, ProfileOverview, ProfileTodoSummaryItem, ProfileTodoSummary as ProfileTodoSummaryViewModel } from '@/types/models';
import { getLargeProfileActionValue, getProfileTodoItemValue } from '@/pages/profile/profile-view';

const props = defineProps<{
  largeTextEnabled: boolean;
  profile: ProfileOverview;
  commonActions: ProfileAction[];
  todoSummary: ProfileTodoSummaryViewModel;
}>();

const interviewTodoValue = computed(() => getProfileTodoItemValue(props.todoSummary, 'interviews'));

defineEmits<{
  actionTap: [target: MockNavigationTarget];
  certificationTap: [];
  largeTextTap: [];
  todoTap: [item: ProfileTodoSummaryItem];
  logout: [];
  toggleLargeText: [];
}>();
</script>

<template>
  <view class="profile-large-mode">
    <view class="profile-large-mode__account ny-card">
      <view class="profile-large-mode__head">
        <EntityAvatar
          :fallback-text="profile.avatarText"
          :image-url="profile.avatarUrl"
          kind="user"
          :name="profile.name"
          shape="circle"
          size="large"
        />
        <view class="profile-large-mode__account-copy">
          <text class="profile-large-mode__name">{{ profile.name }}</text>
          <StatusBadge :text="profile.disabilityAuthStatus" :tone="profile.disabilityAuthStatusTone" />
        </view>
      </view>
    <view class="profile-large-mode__progress-row">
        <text class="profile-large-mode__progress-label">求职准备度 {{ profile.resumeCompleteness }}%</text>
        <view class="profile-large-mode__progress">
          <view class="profile-large-mode__progress-fill" :style="{ width: `${profile.resumeCompleteness}%` }" />
        </view>
      </view>
      <text class="profile-large-mode__progress-hint">先补齐资料，再去看投递记录和认证入口，会更容易判断下一步。</text>
    </view>

    <ProfileTodoSummary :summary="todoSummary" @item-tap="(item) => $emit('todoTap', item)" />

    <view class="profile-large-mode__shortcut ny-card" role="button" tabindex="0" aria-label="查看投递记录" @tap="$emit('actionTap', { type: 'records', tab: '投递' })">
      <view class="profile-large-mode__shortcut-copy">
        <text class="profile-large-mode__shortcut-title">投递记录</text>
        <text class="profile-large-mode__shortcut-desc">查看最近进度，并确认哪些岗位还需要先补资料</text>
      </view>
      <text class="profile-large-mode__link">查看</text>
    </view>

    <view class="profile-large-mode__shortcut ny-card" role="button" tabindex="0" aria-label="查看面试通知" @tap="$emit('actionTap', { type: 'records', tab: '面试' })">
      <view class="profile-large-mode__shortcut-copy">
        <text class="profile-large-mode__shortcut-title">面试通知</text>
        <text class="profile-large-mode__shortcut-desc">{{ interviewTodoValue }}</text>
      </view>
      <text class="profile-large-mode__link">查看</text>
    </view>

    <ProfileCertificationEntry
      :entry="profile.disabilityCertificationEntry"
      :status-text="profile.disabilityAuthStatus"
      @tap="$emit('certificationTap')"
    />

    <view class="profile-large-mode__list ny-card">
      <view v-for="item in commonActions" :key="item.id" class="profile-large-mode__row" role="button" tabindex="0" :aria-label="item.label" @tap="$emit('actionTap', item.target)">
        <text class="profile-large-mode__row-title">{{ item.label }}</text>
        <text class="profile-large-mode__row-value">{{ getLargeProfileActionValue(item) }}</text>
      </view>
      <view class="profile-large-mode__row profile-large-mode__row--text" role="button" tabindex="0" aria-label="大字模式设置" @tap="$emit('largeTextTap')">
        <view class="profile-large-mode__row-copy">
          <text class="profile-large-mode__row-title">大字模式</text>
          <text class="profile-large-mode__row-desc">适合需要更大文字和更少信息密度的阅读场景</text>
        </view>
        <ProfileLargeTextSwitch :active="largeTextEnabled" @toggle="$emit('toggleLargeText')" />
      </view>
      <view class="profile-large-mode__row profile-large-mode__row--action" role="button" tabindex="0" aria-label="退出登录" @tap="$emit('logout')">
        <text class="profile-large-mode__row-title">退出登录</text>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.profile-large-mode {
  display: flex;
  width: 100%;
  min-width: 0;
  align-self: stretch;
  flex-direction: column;
  gap: var(--ny-space-3);
}

.profile-large-mode__account,
.profile-large-mode__list {
  display: flex;
  width: 100%;
  align-self: stretch;
  flex-direction: column;
  padding: 32rpx;
}

.profile-large-mode__account {
  gap: 36rpx;
}

.profile-large-mode__head,
.profile-large-mode__progress-row,
.profile-large-mode__shortcut,
.profile-large-mode__row {
  display: flex;
  width: 100%;
  min-width: 0;
  align-items: center;
}

.profile-large-mode__head {
  gap: 32rpx;
}

.profile-large-mode__account-copy {
  display: flex;
  width: auto;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 18rpx;
}

.profile-large-mode__name {
  color: var(--ny-color-title);
  font-size: var(--ny-font-title-size);
  font-weight: 900;
  line-height: var(--ny-font-title-line);
}

.profile-large-mode__progress-row {
  flex-wrap: nowrap;
  gap: 24rpx;
}

.profile-large-mode__progress-label,
.profile-large-mode__shortcut-desc,
.profile-large-mode__row-value {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-secondary-size);
  line-height: var(--ny-font-secondary-line);
}

.profile-large-mode__progress-hint {
  color: var(--ny-color-text-muted);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.profile-large-mode__progress {
  overflow: hidden;
  width: 300rpx;
  min-width: 180rpx;
  max-width: 300rpx;
  flex: 1;
  height: 16rpx;
  border-radius: var(--ny-radius-pill);
  background: var(--ny-color-filter-bg);
}

.profile-large-mode__progress-fill {
  height: 100%;
  border-radius: var(--ny-radius-pill);
  background: var(--ny-color-primary);
}

.profile-large-mode__shortcut {
  width: 100%;
  min-height: 192rpx;
  align-self: stretch;
  justify-content: space-between;
  gap: 24rpx;
  padding: 32rpx;
}

.profile-large-mode__shortcut-copy {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 6rpx;
}

.profile-large-mode__shortcut-title,
.profile-large-mode__row-title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-section-size);
  font-weight: 900;
  line-height: var(--ny-font-section-line);
}

.profile-large-mode__link {
  flex-shrink: 0;
  color: var(--ny-color-primary);
  font-size: var(--ny-font-assist-size);
  font-weight: 900;
  line-height: var(--ny-font-assist-line);
}

.profile-large-mode__list {
  gap: 0;
}

.profile-large-mode__row {
  min-height: 100rpx;
  justify-content: space-between;
  gap: 24rpx;
  border-bottom: 1rpx solid var(--ny-color-border);
  padding: 20rpx 0;
}

.profile-large-mode__row:last-child {
  border-bottom: 0;
}

.profile-large-mode__row-copy {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 6rpx;
}

.profile-large-mode__row-desc {
  color: var(--ny-color-text-muted);
  font-size: 28rpx;
  line-height: 40rpx;
}

:global(.ny-large-text.profile-page) .profile-large-mode__account,
:global(.ny-large-text.profile-page) .profile-large-mode__shortcut,
:global(.ny-large-text.profile-page) .profile-large-mode__list {
  width: 100%;
  align-self: stretch;
  border-radius: 40rpx;
  padding: 40rpx 32rpx;
}
</style>
