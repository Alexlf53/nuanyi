<script setup lang="ts">
import { ref } from 'vue';
import ContactQrModal from '@/components/ContactQrModal.vue';
import MessageFab from '@/components/MessageFab.vue';
import StatusBadge from '@/components/StatusBadge.vue';
import { getProfileOverview } from '@/adapters/profile-adapter';
import { runMockNavigation } from '@/adapters/mp-navigation';
import { useLargeText } from '@/composables/useLargeText';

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

        <view class="profile-page__cert-entry ny-card" role="button" :aria-label="`${profile.disabilityCertificationEntry.title}，${profile.disabilityCertificationEntry.pendingCopy}`" @tap="runMockNavigation(profile.disabilityCertificationEntry.target)">
          <view class="profile-page__cert-head">
            <view class="profile-page__cert-copy">
              <text class="profile-page__cert-title">{{ profile.disabilityCertificationEntry.title }}</text>
              <text class="profile-page__cert-desc">{{ profile.disabilityCertificationEntry.description }}</text>
            </view>
            <StatusBadge :text="profile.disabilityAuthStatus" tone="warning" />
          </view>
          <view class="profile-page__cert-foot">
            <text class="profile-page__cert-pending">{{ profile.disabilityCertificationEntry.pendingCopy }}</text>
            <text class="profile-page__cert-action">{{ profile.disabilityCertificationEntry.actionText }}</text>
          </view>
        </view>

        <view class="profile-page__large-list ny-card">
          <view v-for="item in commonActions" :key="item.id" class="profile-page__large-row" @tap="runMockNavigation(item.target)">
            <text class="profile-page__large-row-title">{{ item.label }}</text>
            <text class="profile-page__large-row-value">{{ item.id === 'online-resume' ? '完善中' : item.id === 'attachment-resume' ? '1 份' : item.id === 'expectations' ? '3 项' : '杭州' }}</text>
          </view>
          <view class="profile-page__large-row profile-page__large-row--text" @tap="handleSettingTap({ id: 'large-text', label: '大字模式', target: { type: 'toast', title: '' } })">
            <view class="profile-page__large-row-copy">
              <text class="profile-page__large-row-title">大字模式</text>
              <text class="profile-page__large-row-desc">适合需要更大文字和更少信息密度的阅读场景</text>
            </view>
            <view
              class="profile-page__setting-switch"
              :class="{ 'is-active': largeTextEnabled }"
              aria-hidden="true"
              @tap.stop="toggleLargeTextMode"
            >
              <view class="profile-page__setting-switch-knob" />
            </view>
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

      <view class="profile-page__cert-entry ny-card" role="button" :aria-label="`${profile.disabilityCertificationEntry.title}，${profile.disabilityCertificationEntry.pendingCopy}`" @tap="runMockNavigation(profile.disabilityCertificationEntry.target)">
        <view class="profile-page__cert-head">
          <view class="profile-page__cert-copy">
            <text class="profile-page__cert-title">{{ profile.disabilityCertificationEntry.title }}</text>
            <text class="profile-page__cert-desc">{{ profile.disabilityCertificationEntry.description }}</text>
          </view>
          <StatusBadge :text="profile.disabilityAuthStatus" tone="warning" />
        </view>
        <view class="profile-page__cert-foot">
          <text class="profile-page__cert-pending">{{ profile.disabilityCertificationEntry.pendingCopy }}</text>
          <text class="profile-page__cert-action">{{ profile.disabilityCertificationEntry.actionText }}</text>
        </view>
      </view>

      <view class="profile-page__section ny-card">
        <text class="ny-section-title">常用功能</text>
        <view class="profile-page__grid">
          <button
            v-for="item in commonActions"
            :key="item.id"
            class="profile-page__grid-item"
            :aria-label="item.label"
            @tap="runMockNavigation(item.target)"
          >
            <view class="profile-page__action-icon" :class="`profile-page__action-icon--${item.id}`" aria-hidden="true">
              <template v-if="item.id === 'online-resume'">
                <view class="profile-page__icon-line profile-page__icon-line--long" />
                <view class="profile-page__icon-line" />
                <view class="profile-page__icon-line profile-page__icon-line--short" />
              </template>
              <template v-else-if="item.id === 'attachment-resume'">
                <view class="profile-page__clip-ring" />
                <view class="profile-page__clip-tail" />
              </template>
              <template v-else-if="item.id === 'expectations'">
                <view class="profile-page__target-ring" />
                <view class="profile-page__target-dot" />
              </template>
              <template v-else>
                <view class="profile-page__pin-head" />
                <view class="profile-page__pin-foot" />
              </template>
            </view>
            <text class="profile-page__grid-label">{{ item.label }}</text>
          </button>
        </view>
      </view>

      <view class="profile-page__section ny-card">
        <text class="ny-section-title">设置</text>
        <view v-for="item in settings" :key="item.id" class="profile-page__setting-row" role="button" :aria-label="item.label" @tap="handleSettingTap(item)">
          <text>{{ item.label }}</text>
          <view
            v-if="item.id === 'large-text'"
            class="profile-page__setting-switch"
            :class="{ 'is-active': largeTextEnabled }"
            aria-hidden="true"
            @tap.stop="toggleLargeTextMode"
          >
            <view class="profile-page__setting-switch-knob" />
          </view>
          <text v-else class="profile-page__setting-value">›</text>
        </view>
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
.profile-page__cert-entry,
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
.profile-page__section,
.profile-page__cert-entry,
.profile-page__cert-copy {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 18rpx;
}

.profile-page__cert-entry {
  flex: none;
  gap: 22rpx;
}

.profile-page__cert-head,
.profile-page__cert-foot {
  display: flex;
  min-width: 0;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18rpx;
}

.profile-page__cert-head {
  flex-wrap: wrap;
}

.profile-page__cert-foot {
  align-items: center;
  border-top: 1rpx solid var(--ny-color-border);
  padding-top: 18rpx;
}

.profile-page__cert-title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-section-size);
  font-weight: 800;
  line-height: var(--ny-font-section-line);
}

.profile-page__cert-desc,
.profile-page__cert-pending {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.profile-page__cert-pending {
  flex: 1;
  color: var(--ny-color-warning);
  font-weight: 700;
}

.profile-page__cert-action {
  flex-shrink: 0;
  color: var(--ny-color-primary);
  font-size: var(--ny-font-assist-size);
  font-weight: 800;
  line-height: var(--ny-font-assist-line);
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
.ny-large-text.profile-page .profile-page__cert-entry,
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

.ny-large-text.profile-page .profile-page__cert-title {
  font-size: 34rpx;
  line-height: 52rpx;
}

.ny-large-text.profile-page .profile-page__cert-desc,
.ny-large-text.profile-page .profile-page__cert-pending,
.ny-large-text.profile-page .profile-page__cert-action {
  font-size: 30rpx;
  line-height: 46rpx;
}

.ny-large-text.profile-page .profile-page__cert-foot {
  flex-direction: column;
  align-items: flex-start;
}

.profile-page__hint,
.profile-page__setting-row {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.profile-page__grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  column-gap: 8rpx;
  row-gap: 0;
}

.profile-page__grid-item {
  display: flex;
  min-width: 0;
  min-height: 124rpx;
  align-items: center;
  flex-direction: column;
  justify-content: center;
  gap: 12rpx;
  border-radius: var(--ny-radius-control);
  background: transparent;
  color: var(--ny-color-title);
  font-size: 30rpx;
  font-weight: 800;
  padding: 0 4rpx;
}

.profile-page__grid-item::after {
  border: 0;
}

.profile-page__action-icon {
  position: relative;
  display: flex;
  width: 48rpx;
  height: 48rpx;
  align-items: center;
  justify-content: center;
  color: var(--ny-color-primary);
}

.profile-page__action-icon--online-resume,
.profile-page__action-icon--attachment-resume {
  flex-direction: column;
  gap: 5rpx;
  border: 4rpx solid currentColor;
  border-radius: 8rpx;
}

.profile-page__action-icon--online-resume::before,
.profile-page__action-icon--attachment-resume::before {
  position: absolute;
  top: -4rpx;
  right: -4rpx;
  width: 16rpx;
  height: 16rpx;
  border-bottom: 4rpx solid currentColor;
  border-left: 4rpx solid currentColor;
  border-bottom-left-radius: 6rpx;
  background: var(--ny-color-card-bg);
  content: "";
}

.profile-page__icon-line {
  width: 24rpx;
  height: 4rpx;
  border-radius: var(--ny-radius-pill);
  background: currentColor;
}

.profile-page__icon-line--long {
  width: 28rpx;
}

.profile-page__icon-line--short {
  width: 18rpx;
}

.profile-page__clip-ring {
  width: 20rpx;
  height: 28rpx;
  border: 4rpx solid currentColor;
  border-bottom-color: transparent;
  border-radius: 16rpx 16rpx 8rpx 8rpx;
  transform: rotate(36deg);
}

.profile-page__clip-tail {
  position: absolute;
  right: 12rpx;
  bottom: 9rpx;
  width: 14rpx;
  height: 4rpx;
  border-radius: var(--ny-radius-pill);
  background: currentColor;
  transform: rotate(36deg);
}

.profile-page__action-icon--expectations {
  border: 4rpx solid currentColor;
  border-radius: var(--ny-radius-pill);
}

.profile-page__target-ring {
  width: 24rpx;
  height: 24rpx;
  border: 4rpx solid currentColor;
  border-radius: var(--ny-radius-pill);
}

.profile-page__target-dot {
  position: absolute;
  width: 8rpx;
  height: 8rpx;
  border-radius: var(--ny-radius-pill);
  background: currentColor;
}

.profile-page__action-icon--address {
  align-items: flex-start;
  padding-top: 2rpx;
}

.profile-page__pin-head {
  position: relative;
  width: 32rpx;
  height: 32rpx;
  border: 4rpx solid currentColor;
  border-radius: 50% 50% 50% 8rpx;
  transform: rotate(-45deg);
}

.profile-page__pin-head::after {
  position: absolute;
  top: 8rpx;
  left: 8rpx;
  width: 8rpx;
  height: 8rpx;
  border-radius: var(--ny-radius-pill);
  background: currentColor;
  content: "";
}

.profile-page__pin-foot {
  position: absolute;
  bottom: 2rpx;
  width: 28rpx;
  height: 4rpx;
  border-radius: var(--ny-radius-pill);
  background: currentColor;
  opacity: 0.22;
}

.profile-page__grid-label {
  color: var(--ny-color-title);
  font-size: var(--ny-font-secondary-size);
  font-weight: 800;
  line-height: var(--ny-font-secondary-line);
  text-align: center;
  white-space: nowrap;
}

.profile-page__setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
  border-bottom: 1rpx solid var(--ny-color-border);
  padding: 20rpx 0;
}

.profile-page__setting-row:last-child {
  border-bottom: 0;
}

.profile-page__setting-value {
  flex-shrink: 0;
  color: var(--ny-color-text-muted);
}

.profile-page__setting-switch {
  position: relative;
  display: flex;
  flex-shrink: 0;
  width: 92rpx;
  height: 52rpx;
  align-items: center;
  border-radius: var(--ny-radius-pill);
  padding: 4rpx;
  background: var(--ny-color-border);
  box-shadow: inset 0 0 0 1rpx rgba(17, 17, 17, 0.04);
  transition: background 0.2s ease;
}

.profile-page__setting-switch.is-active {
  background: var(--ny-color-primary);
}

.profile-page__setting-switch-knob {
  width: 44rpx;
  height: 44rpx;
  border-radius: var(--ny-radius-pill);
  background: var(--ny-color-card-bg);
  box-shadow: 0 4rpx 10rpx rgba(17, 17, 17, 0.14);
  transition: transform 0.2s ease;
}

.profile-page__setting-switch.is-active .profile-page__setting-switch-knob {
  transform: translateX(40rpx);
}

.ny-large-text.profile-page .profile-page__setting-switch {
  width: 148rpx;
  height: 80rpx;
  padding: 6rpx;
}

.ny-large-text.profile-page .profile-page__setting-switch-knob {
  width: 68rpx;
  height: 68rpx;
  box-shadow: 0 6rpx 14rpx rgba(17, 17, 17, 0.16);
}

.ny-large-text.profile-page .profile-page__setting-switch.is-active .profile-page__setting-switch-knob {
  transform: translateX(68rpx);
}
</style>
