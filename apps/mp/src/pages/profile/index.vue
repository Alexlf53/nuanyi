<script setup lang="ts">
import { ref } from 'vue';
import ContactQrModal from '@/components/ContactQrModal.vue';
import MessageFab from '@/components/MessageFab.vue';
import ProfileActionGrid from '@/components/profile/ProfileActionGrid.vue';
import ProfileCertificationEntry from '@/components/profile/ProfileCertificationEntry.vue';
import ProfileLargeTextSwitch from '@/components/profile/ProfileLargeTextSwitch.vue';
import ProfileSettingsList from '@/components/profile/ProfileSettingsList.vue';
import StatusBadge from '@/components/StatusBadge.vue';
import { getProfileOverview } from '@/adapters/profile-adapter';
import { runMockNavigation } from '@/adapters/mp-navigation';
import { useLargeText } from '@/composables/useLargeText';
import { getLargeProfileActionValue } from './profile-view';

const { profile, commonActions, settings } = getProfileOverview();
const contactOpen = ref(false);
const { largeTextEnabled, toggleLargeText } = useLargeText();

function toggleLargeTextMode() {
  toggleLargeText();
  uni.showToast({ title: largeTextEnabled.value ? '大字模式已开启' : '大字模式已关闭', icon: 'none' });
}

function handleSettingTap(item: (typeof settings)[number]) {
  if (item.id === 'large-text') {
    toggleLargeTextMode();
    return;
  }

  runMockNavigation(item.target);
}
</script>

<template>
  <view class="ny-page profile-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <template v-if="largeTextEnabled">
      <view class="profile-page__large-mode">
        <view class="profile-page__large-account ny-card">
          <view class="profile-page__large-head">
            <view class="profile-page__avatar profile-page__avatar--large" :aria-label="`${profile.name}头像`">{{ profile.avatarText }}</view>
            <view class="profile-page__account-copy profile-page__account-copy--large">
              <text class="profile-page__name">{{ profile.name }}</text>
              <StatusBadge :text="profile.disabilityAuthStatus" tone="warning" />
            </view>
          </view>
          <view class="profile-page__large-progress-row">
            <text class="profile-page__large-progress-label">简历完整度 {{ profile.resumeCompleteness }}%</text>
            <view class="profile-page__progress profile-page__progress--large">
              <view class="profile-page__progress-fill" :style="{ width: `${profile.resumeCompleteness}%` }" />
            </view>
          </view>
        </view>

        <view class="profile-page__large-shortcut ny-card" @tap="runMockNavigation({ type: 'records', tab: '投递' })">
          <view class="profile-page__large-shortcut-copy">
            <text class="profile-page__large-shortcut-title">投递记录</text>
            <text class="profile-page__large-shortcut-desc">查看最近进度和企业反馈</text>
          </view>
          <text class="profile-page__large-link">查看</text>
        </view>

        <view class="profile-page__large-shortcut ny-card" @tap="runMockNavigation({ type: 'records', tab: '面试' })">
          <view class="profile-page__large-shortcut-copy">
            <text class="profile-page__large-shortcut-title">面试通知</text>
            <text class="profile-page__large-shortcut-desc">1 条待确认，建议今天处理</text>
          </view>
          <text class="profile-page__large-link">查看</text>
        </view>

        <ProfileCertificationEntry
          :entry="profile.disabilityCertificationEntry"
          :status-text="profile.disabilityAuthStatus"
          @tap="runMockNavigation(profile.disabilityCertificationEntry.target)"
        />

        <view class="profile-page__large-list ny-card">
          <view v-for="item in commonActions" :key="item.id" class="profile-page__large-row" @tap="runMockNavigation(item.target)">
            <text class="profile-page__large-row-title">{{ item.label }}</text>
            <text class="profile-page__large-row-value">{{ getLargeProfileActionValue(item) }}</text>
          </view>
          <view class="profile-page__large-row profile-page__large-row--text" @tap="handleSettingTap({ id: 'large-text', label: '大字模式', target: { type: 'toast', title: '' } })">
            <view class="profile-page__large-row-copy">
              <text class="profile-page__large-row-title">大字模式</text>
              <text class="profile-page__large-row-desc">适合需要更大文字和更少信息密度的阅读场景</text>
            </view>
            <ProfileLargeTextSwitch :active="largeTextEnabled" @toggle="toggleLargeTextMode" />
          </view>
        </view>
      </view>
    </template>

    <template v-else>
      <view class="profile-page__account ny-card">
        <view class="profile-page__avatar" :aria-label="`${profile.name}头像`">{{ profile.avatarText }}</view>
        <view class="profile-page__account-copy">
          <text class="profile-page__name">{{ profile.name }}</text>
          <view class="profile-page__badges">
            <StatusBadge :text="profile.realNameAuthStatus" tone="warning" />
            <StatusBadge :text="profile.disabilityAuthStatus" tone="warning" />
          </view>
        </view>
      </view>

      <view class="profile-page__resume ny-card">
        <view class="profile-page__resume-head">
          <text class="ny-section-title">简历完整度</text>
          <text class="profile-page__percent">{{ profile.resumeCompleteness }}%</text>
        </view>
        <view class="profile-page__progress">
          <view class="profile-page__progress-fill" :style="{ width: `${profile.resumeCompleteness}%` }" />
        </view>
        <text class="profile-page__hint">继续补齐教育或工作经历后，可提高投递通过率。</text>
      </view>

      <ProfileCertificationEntry
        :entry="profile.disabilityCertificationEntry"
        :status-text="profile.disabilityAuthStatus"
        @tap="runMockNavigation(profile.disabilityCertificationEntry.target)"
      />

      <view class="profile-page__section ny-card">
        <text class="ny-section-title">常用功能</text>
        <ProfileActionGrid :actions="commonActions" @action-tap="(item) => runMockNavigation(item.target)" />
      </view>

      <view class="profile-page__section ny-card">
        <text class="ny-section-title">设置</text>
        <ProfileSettingsList
          :large-text-enabled="largeTextEnabled"
          :settings="settings"
          @setting-tap="handleSettingTap"
          @toggle-large-text="toggleLargeTextMode"
        />
      </view>
    </template>

    <MessageFab @tap="contactOpen = true" />
    <ContactQrModal :open="contactOpen" @close="contactOpen = false" />
  </view>
</template>

<style scoped lang="scss">
.profile-page {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: var(--ny-space-3);
  padding: 20rpx var(--ny-page-padding-x) 0;
}

.profile-page__account,
.profile-page__resume,
.profile-page__section,
.profile-page__large-account,
.profile-page__large-shortcut,
.profile-page__large-list {
  padding: 32rpx;
}

.profile-page__account {
  display: flex;
  align-items: center;
  gap: 24rpx;
}

.profile-page__avatar {
  display: flex;
  width: 112rpx;
  height: 112rpx;
  align-items: center;
  justify-content: center;
  border-radius: var(--ny-radius-pill);
  background: var(--ny-color-primary-light);
  color: var(--ny-color-primary);
  font-size: 44rpx;
  font-weight: 900;
}

.profile-page__avatar--large {
  width: 112rpx;
  height: 112rpx;
  background: var(--ny-color-primary);
  color: var(--ny-color-on-primary);
  font-size: 36rpx;
}

.profile-page__account-copy,
.profile-page__resume,
.profile-page__section {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 18rpx;
}

.profile-page__name {
  color: var(--ny-color-title);
  font-size: var(--ny-font-title-size);
  font-weight: 900;
  line-height: var(--ny-font-title-line);
}

.profile-page__badges,
.profile-page__resume-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.profile-page__badges {
  justify-content: flex-start;
  flex-wrap: wrap;
}

.profile-page__percent {
  color: var(--ny-color-primary);
  font-size: var(--ny-font-section-size);
  font-weight: 900;
  line-height: var(--ny-font-section-line);
}

.profile-page__progress {
  overflow: hidden;
  height: 18rpx;
  border-radius: var(--ny-radius-pill);
  background: var(--ny-color-filter-bg);
}

.profile-page__progress-fill {
  height: 100%;
  border-radius: var(--ny-radius-pill);
  background: var(--ny-color-primary);
}

.profile-page__large-account,
.profile-page__large-list {
  display: flex;
  width: 100%;
  align-self: stretch;
  flex-direction: column;
}

.profile-page__large-account {
  gap: 36rpx;
}

.profile-page__large-mode {
  display: flex;
  width: 100%;
  min-width: 0;
  align-self: stretch;
  flex-direction: column;
  gap: var(--ny-space-3);
}

.profile-page__large-head,
.profile-page__large-progress-row,
.profile-page__large-shortcut,
.profile-page__large-row {
  display: flex;
  width: 100%;
  min-width: 0;
  align-items: center;
}

.profile-page__large-head {
  gap: 32rpx;
}

.profile-page__large-progress-row {
  flex-wrap: nowrap;
  gap: 24rpx;
}

.profile-page__large-progress-label,
.profile-page__large-shortcut-desc,
.profile-page__large-row-value {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-secondary-size);
  line-height: var(--ny-font-secondary-line);
}

.profile-page__progress--large {
  width: 300rpx;
  min-width: 180rpx;
  max-width: 300rpx;
  flex: 1;
  height: 16rpx;
}

.profile-page__large-shortcut {
  width: 100%;
  min-height: 192rpx;
  align-self: stretch;
  justify-content: space-between;
  gap: 24rpx;
}

.profile-page__large-shortcut-copy {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 6rpx;
}

.profile-page__large-shortcut-title,
.profile-page__large-row-title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-section-size);
  font-weight: 900;
  line-height: var(--ny-font-section-line);
}

.profile-page__large-link {
  flex-shrink: 0;
  color: var(--ny-color-primary);
  font-size: var(--ny-font-assist-size);
  font-weight: 900;
  line-height: var(--ny-font-assist-line);
}

.profile-page__large-list {
  gap: 0;
}

.profile-page__large-row {
  min-height: 100rpx;
  justify-content: space-between;
  gap: 24rpx;
  border-bottom: 1rpx solid var(--ny-color-border);
  padding: 20rpx 0;
}

.profile-page__large-row:last-child {
  border-bottom: 0;
}

.profile-page__large-row-copy {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 6rpx;
}

.ny-large-text.profile-page {
  width: 100%;
  min-width: 0;
  padding: 24rpx 32rpx 0;
}

.ny-large-text.profile-page .profile-page__large-account,
.ny-large-text.profile-page .profile-page__large-shortcut,
.ny-large-text.profile-page .profile-page__large-list {
  width: 100%;
  align-self: stretch;
  border-radius: 40rpx;
  padding: 40rpx 32rpx;
}

.ny-large-text.profile-page .profile-page__account-copy--large {
  width: auto;
  min-width: 0;
  flex: 1;
}

.profile-page__large-row-desc {
  color: var(--ny-color-text-muted);
  font-size: 28rpx;
  line-height: 40rpx;
}

.profile-page__hint {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}
</style>
