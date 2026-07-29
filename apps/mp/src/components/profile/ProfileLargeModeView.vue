<script setup lang="ts">
import EntityAvatar from '@/components/EntityAvatar.vue';
import ProfileActionGrid from '@/components/profile/ProfileActionGrid.vue';
import ProfileCertificationEntry from '@/components/profile/ProfileCertificationEntry.vue';
import ProfileLargeTextSwitch from '@/components/profile/ProfileLargeTextSwitch.vue';
import type { MockNavigationTarget, ProfileAction, ProfileOverview } from '@/types/models';

const { largeTextEnabled, profile, commonActions } = defineProps<{
  largeTextEnabled: boolean;
  profile: ProfileOverview;
  commonActions: ProfileAction[];
}>();

defineEmits<{
  actionTap: [target: MockNavigationTarget];
  accountTap: [];
  avatarTap: [];
  certificationTap: [];
  largeTextTap: [];
  logout: [];
  toggleLargeText: [];
}>();
</script>

<template>
  <view class="profile-large-mode">
    <view class="profile-large-mode__account ny-card" role="button" tabindex="0" aria-label="编辑个人信息" @tap="$emit('accountTap')">
      <view class="profile-large-mode__head">
        <EntityAvatar
          @tap.stop="$emit('avatarTap')"
          :fallback-text="profile.avatarText"
          :image-url="profile.avatarUrl"
          kind="user"
          :name="profile.name"
          shape="circle"
          size="large"
        />
        <view class="profile-large-mode__account-copy">
          <text class="profile-large-mode__name">{{ profile.name }}</text>
          <text v-if="profile.disabilityType || profile.disabilityLevel" class="profile-large-mode__disability-info">
            {{ [profile.disabilityType, profile.disabilityLevel].filter(Boolean).join(' · ') }}
          </text>
        </view>
        <text class="profile-large-mode__chevron" aria-hidden="true">›</text>
      </view>
    <view class="profile-large-mode__progress-row">
        <text class="profile-large-mode__progress-label">在线简历完善度 {{ profile.resumeCompleteness }}%</text>
        <view class="profile-large-mode__progress">
          <view class="profile-large-mode__progress-fill" :style="{ width: `${profile.resumeCompleteness}%` }" />
        </view>
      </view>
    </view>

    <ProfileCertificationEntry
      :entry="profile.disabilityCertificationEntry"
      @tap="$emit('certificationTap')"
    />

    <view class="profile-large-mode__actions ny-card">
      <text class="ny-section-title">常用功能</text>
      <ProfileActionGrid :actions="commonActions" @action-tap="(item) => $emit('actionTap', item.target)" />
    </view>

    <view class="profile-large-mode__list ny-card">
      <view class="profile-large-mode__row profile-large-mode__row--text" role="button" tabindex="0" aria-label="大字模式设置" @tap="$emit('largeTextTap')">
        <view class="profile-large-mode__row-copy">
          <text class="profile-large-mode__row-title">大字模式</text>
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
.profile-large-mode__actions,
.profile-large-mode__list {
  display: flex;
  width: 100%;
  align-self: stretch;
  flex-direction: column;
  padding: 32rpx;
}

.profile-large-mode__actions {
  padding-bottom: 20rpx;
}

.profile-large-mode__account {
  gap: 36rpx;
}

.profile-large-mode__head,
.profile-large-mode__progress-row,
.profile-large-mode__row {
  display: flex;
  width: 100%;
  min-width: 0;
  align-items: center;
}

.profile-large-mode__head {
  gap: 32rpx;
}

.profile-large-mode__disability-info {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.profile-large-mode__chevron {
  flex: none;
  color: var(--ny-color-text-muted);
  font-size: 56rpx;
  line-height: 1;
}

.profile-large-mode__account-copy {
  display: flex;
  width: auto;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 8rpx;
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
.profile-large-mode__row-value {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-secondary-size);
  line-height: var(--ny-font-secondary-line);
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

.profile-large-mode__row-title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-section-size);
  font-weight: 900;
  line-height: var(--ny-font-section-line);
}

.profile-large-mode__list {
  gap: 0;
  padding-bottom: 16rpx;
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

:global(.ny-large-text.profile-page) .profile-large-mode__account,
:global(.ny-large-text.profile-page) .profile-large-mode__actions,
:global(.ny-large-text.profile-page) .profile-large-mode__list {
  width: 100%;
  align-self: stretch;
  border-radius: 40rpx;
  padding: 40rpx 32rpx;
}
</style>
