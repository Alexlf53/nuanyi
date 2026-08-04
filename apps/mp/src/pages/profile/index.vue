<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import { onLoad, onShow, onTabItemTap } from '@dcloudio/uni-app';
import ProfileActionGrid from '@/components/profile/ProfileActionGrid.vue';
import ProfileAccountCard from '@/components/profile/ProfileAccountCard.vue';
import ProfileCertificationEntry from '@/components/profile/ProfileCertificationEntry.vue';
import ProfileLargeModeView from '@/components/profile/ProfileLargeModeView.vue';
import ProfileSettingsList from '@/components/profile/ProfileSettingsList.vue';
import RuntimeState from '@/components/RuntimeState.vue';
import { clearMiniappSession } from '@/adapters/miniapp-session';
import { requireMiniappLogin } from '@/adapters/miniapp-auth-gate';
import { loadProfileOverviewWithCertificationStatus, mergeCertificationStatus } from '@/adapters/profile-adapter';
import { loadMiniappProfileAvatarOriginalImage } from '@/adapters/miniapp-profile-avatar-api';
import { runMiniappNavigation } from '@/adapters/mp-navigation';
import { useLargeText } from '@/composables/useLargeText';
import type { ProfileAction, ProfileOverview, RuntimeStateCopy } from '@/types/models';
import type { MiniappProfileAvatarDto } from '@nuanyi/shared-kernel';

const profile = ref<ProfileOverview>();
const profileAvatar = ref<MiniappProfileAvatarDto>();
const commonActions: ProfileAction[] = [
  { id: 'online-resume', label: '在线简历', target: { type: 'resume' } },
  { id: 'attachment-resume', label: '附件简历', target: { type: 'resume', section: 'attachment' } },
  { id: 'expectations', label: '求职期望', target: { type: 'jobExpectations' } },
  { id: 'address', label: '住址管理', target: { type: 'address' } },
];
const settings: ProfileAction[] = [
  { id: 'large-text', label: '大字模式', target: { type: 'toast', title: '' } },
  { id: 'logout', label: '退出登录', target: { type: 'login' } }
];
const profileRuntimeCopy = ref<RuntimeStateCopy | undefined>({
  state: 'loading',
  title: '正在加载个人资料',
  description: '正在同步个人资料和求职概览，请稍候。'
});
const { largeTextEnabled, toggleLargeText } = useLargeText();
let profileNeedsRefresh = true;

function markProfileChanged() {
  profileNeedsRefresh = true;
}

onLoad(() => {
  uni.$on('profile-overview-changed', markProfileChanged);
});

onBeforeUnmount(() => {
  uni.$off('profile-overview-changed', markProfileChanged);
});

onShow(() => {
  if (!requireMiniappLogin('/pages/profile/index')) {
    return;
  }

  if (!profileNeedsRefresh) {
    return;
  }

  profileNeedsRefresh = false;
  void refreshProfileRuntime();
});

onTabItemTap(() => {
  requireMiniappLogin('/pages/profile/index');
});

async function refreshProfileRuntime() {
  profileRuntimeCopy.value = {
    state: 'loading',
    title: '正在加载个人资料',
    description: '正在同步个人资料和求职概览，请稍候。'
  };
  try {
    const { profile: nextProfile, avatar, avatarUrl, certification } = await loadProfileOverviewWithCertificationStatus();
    profile.value = nextProfile;
    profileAvatar.value = avatar;
    profileRuntimeCopy.value = undefined;
    if (avatarUrl) {
      void avatarUrl.then((nextAvatarUrl) => {
        if (profile.value?.id === nextProfile.id) {
          profile.value = { ...profile.value, avatarUrl: nextAvatarUrl };
        }
      });
    }
    void certification
      .then((nextCertification) => {
        if (profile.value?.id === nextProfile.id) {
          profile.value = mergeCertificationStatus(profile.value, nextCertification);
        }
      })
      .catch(() => undefined);
  } catch {
    profileRuntimeCopy.value = {
      state: 'error',
      title: '个人资料暂不可用',
      description: '当前无法同步个人资料和求职概览，请稍后重试。',
      actionText: '重试'
    };
  }
}

function retryProfileRuntime() {
  void refreshProfileRuntime();
}

function toggleLargeTextMode() {
  toggleLargeText();
}

function handleSettingTap(item: (typeof settings)[number]) {
  if (item.id === 'large-text') {
    toggleLargeTextMode();
    return;
  }

  if (item.id === 'logout') {
    clearMiniappSession();
    uni.reLaunch({ url: '/pages/auth/login' });
    return;
  }
}

function previewAvatar() {
  const avatar = profileAvatar.value;
  if (!avatar) return;

  void loadMiniappProfileAvatarOriginalImage(avatar).then((originalImageUrl) => {
    if (originalImageUrl) {
      uni.previewImage({ current: originalImageUrl, urls: [originalImageUrl] });
    }
  });
}

</script>

<template>
  <view class="ny-page profile-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <RuntimeState v-if="profileRuntimeCopy" :copy="profileRuntimeCopy" @action="retryProfileRuntime" />

    <template v-else-if="profile && largeTextEnabled">
      <ProfileLargeModeView
        :avatar-text="profile.avatarText"
        :avatar-url="profile.avatarUrl"
        :certification-entry="profile.disabilityCertificationEntry"
        :common-actions="commonActions"
        :large-text-enabled="largeTextEnabled"
        :name="profile.name"
        @action-tap="runMiniappNavigation"
        @account-tap="runMiniappNavigation({ type: 'resume', section: 'basic' })"
        @avatar-tap="previewAvatar"
        @certification-tap="runMiniappNavigation(profile.disabilityCertificationEntry.target)"
        @large-text-tap="handleSettingTap({ id: 'large-text', label: '大字模式', target: { type: 'toast', title: '' } })"
        @toggle-large-text="toggleLargeTextMode"
        @logout="handleSettingTap({ id: 'logout', label: '退出登录', target: { type: 'login' } })"
      />
    </template>

    <template v-else-if="profile">
      <ProfileAccountCard
        :avatar-text="profile.avatarText"
        :avatar-url="profile.avatarUrl"
        :name="profile.name"
        @tap="runMiniappNavigation({ type: 'resume', section: 'basic' })"
        @avatar-tap="previewAvatar"
      />
      <ProfileCertificationEntry
        :entry="profile.disabilityCertificationEntry"
        @tap="runMiniappNavigation(profile.disabilityCertificationEntry.target)"
      />

      <view class="profile-page__section profile-page__actions-section ny-card">
        <text class="ny-section-title">常用功能</text>
        <ProfileActionGrid :actions="commonActions" @action-tap="(item) => runMiniappNavigation(item.target)" />
      </view>

      <view class="profile-page__section profile-page__settings-section ny-card">
        <text class="ny-section-title">设置</text>
        <ProfileSettingsList
          :large-text-enabled="largeTextEnabled"
          :settings="settings"
          @setting-tap="handleSettingTap"
          @toggle-large-text="toggleLargeTextMode"
        />
      </view>
    </template>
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

.profile-page__section {
  padding: 32rpx;
}

.profile-page__section {
  display: flex;
  min-width: 0;
  flex: none;
  flex-direction: column;
  gap: 18rpx;
}

.profile-page__section.profile-page__settings-section {
  flex: none;
  padding-bottom: 16rpx;
}

.profile-page__section.profile-page__actions-section {
  padding-bottom: 16rpx;
}

.ny-large-text.profile-page {
  width: 100%;
  min-width: 0;
  padding: 24rpx 32rpx 0;
}

.ny-large-text.profile-page .profile-page__section {
  border-radius: 36rpx;
  padding: 40rpx 32rpx;
}

.ny-large-text.profile-page .profile-page__settings-section {
  padding-bottom: 20rpx;
}

.ny-large-text.profile-page .profile-page__actions-section {
  padding-bottom: 20rpx;
}
</style>
