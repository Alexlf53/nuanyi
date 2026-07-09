<script setup lang="ts">
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import ContactQrModal from '@/components/ContactQrModal.vue';
import MessageFab from '@/components/MessageFab.vue';
import ProfileActionGrid from '@/components/profile/ProfileActionGrid.vue';
import ProfileAccountCard from '@/components/profile/ProfileAccountCard.vue';
import ProfileCertificationEntry from '@/components/profile/ProfileCertificationEntry.vue';
import ProfileLargeModeView from '@/components/profile/ProfileLargeModeView.vue';
import ProfileResumeCard from '@/components/profile/ProfileResumeCard.vue';
import ProfileSettingsList from '@/components/profile/ProfileSettingsList.vue';
import { getProfileOverview, loadProfileOverviewWithCertificationStatus } from '@/adapters/profile-adapter';
import { runMockNavigation } from '@/adapters/mp-navigation';
import { useLargeText } from '@/composables/useLargeText';

const overview = getProfileOverview();
const profile = ref(overview.profile);
const commonActions = overview.commonActions;
const settings = overview.settings;
const contactOpen = ref(false);
const { largeTextEnabled, toggleLargeText } = useLargeText();

onLoad(async () => {
  const nextOverview = await loadProfileOverviewWithCertificationStatus();
  profile.value = nextOverview.profile;
});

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
      <ProfileLargeModeView
        :common-actions="commonActions"
        :large-text-enabled="largeTextEnabled"
        :profile="profile"
        @action-tap="runMockNavigation"
        @certification-tap="runMockNavigation(profile.disabilityCertificationEntry.target)"
        @large-text-tap="handleSettingTap({ id: 'large-text', label: '大字模式', target: { type: 'toast', title: '' } })"
        @toggle-large-text="toggleLargeTextMode"
      />
    </template>

    <template v-else>
      <ProfileAccountCard :profile="profile" />
      <ProfileResumeCard :completeness="profile.resumeCompleteness" />

      <text class="profile-page__module-tip">先看求职准备度，再补齐认证和简历资料，后续查看投递进度会更清楚。</text>

      <view class="profile-page__section profile-page__interview-entry ny-card" @tap="runMockNavigation({ type: 'records', tab: '面试' })">
        <text class="ny-section-title">面试安排</text>
        <text class="profile-page__entry-copy">去记录里的面试分组查看待确认、待面试和结果状态。</text>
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

.profile-page__section {
  padding: 32rpx;
}

.profile-page__section {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 18rpx;
}

.profile-page__module-tip {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.profile-page__interview-entry {
  gap: 12rpx;
}

.profile-page__entry-copy {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.ny-large-text.profile-page {
  width: 100%;
  min-width: 0;
  padding: 24rpx 32rpx 0;
}
</style>
