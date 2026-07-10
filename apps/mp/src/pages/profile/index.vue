<script setup lang="ts">
import { computed, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import ContactQrModal from '@/components/ContactQrModal.vue';
import MessageFab from '@/components/MessageFab.vue';
import MessagePanel from '@/components/MessagePanel.vue';
import ProfileActionGrid from '@/components/profile/ProfileActionGrid.vue';
import ProfileAccountCard from '@/components/profile/ProfileAccountCard.vue';
import ProfileCertificationEntry from '@/components/profile/ProfileCertificationEntry.vue';
import ProfileLargeModeView from '@/components/profile/ProfileLargeModeView.vue';
import ProfileResumeCard from '@/components/profile/ProfileResumeCard.vue';
import ProfileSettingsList from '@/components/profile/ProfileSettingsList.vue';
import ProfileTodoSummary from '@/components/profile/ProfileTodoSummary.vue';
import { getMessages, loadMessagesWithState, readAllMessages, readMessage } from '@/adapters/message-adapter';
import { getProfileTodoSummary, loadProfileTodoSummary } from '@/adapters/me-overview-adapter';
import { getProfileOverview, loadProfileOverviewWithCertificationStatus } from '@/adapters/profile-adapter';
import { runMockNavigation } from '@/adapters/mp-navigation';
import { useLargeText } from '@/composables/useLargeText';

const overview = getProfileOverview();
const profile = ref(overview.profile);
const messageData = ref(getMessages());
const todoSummary = ref(getProfileTodoSummary());
const commonActions = overview.commonActions;
const settings = overview.settings;
const contactOpen = ref(false);
const messageOpen = ref(false);
const { largeTextEnabled, toggleLargeText } = useLargeText();
const unreadCount = computed(() => messageData.value.items.filter((item) => item.unread).length);

onLoad(async () => {
  const [nextOverview, nextMessages, nextTodoSummary] = await Promise.all([
    loadProfileOverviewWithCertificationStatus(),
    loadMessagesWithState(),
    loadProfileTodoSummary()
  ]);
  profile.value = nextOverview.profile;
  messageData.value = nextMessages.data;
  todoSummary.value = nextTodoSummary;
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

async function openMessage(item: (typeof messageData.value.items)[number]) {
  messageData.value = {
    ...messageData.value,
    items: await readMessage(item.id)
  };

  if (item.mockTarget.type === 'messages') {
    uni.showToast({ title: '暂未找到对应通知对象', icon: 'none' });
    return;
  }

  messageOpen.value = false;
  runMockNavigation(item.mockTarget);
}

async function markAllRead() {
  messageData.value = {
    ...messageData.value,
    items: await readAllMessages()
  };
}
</script>

<template>
  <view class="ny-page profile-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <template v-if="largeTextEnabled">
      <ProfileLargeModeView
        :common-actions="commonActions"
        :large-text-enabled="largeTextEnabled"
        :profile="profile"
        :todo-summary="todoSummary"
        @action-tap="runMockNavigation"
        @certification-tap="runMockNavigation(profile.disabilityCertificationEntry.target)"
        @todo-tap="(item) => runMockNavigation(item.target)"
        @large-text-tap="handleSettingTap({ id: 'large-text', label: '大字模式', target: { type: 'toast', title: '' } })"
        @toggle-large-text="toggleLargeTextMode"
      />
    </template>

    <template v-else>
      <ProfileAccountCard :profile="profile" />
      <ProfileResumeCard :completeness="profile.resumeCompleteness" />

      <ProfileTodoSummary :summary="todoSummary" @item-tap="(item) => runMockNavigation(item.target)" />

      <text class="profile-page__module-tip">先看求职准备度，再补齐认证和简历资料，后续查看投递进度会更清楚。</text>

      <view
        class="profile-page__section profile-page__interview-entry ny-card"
        role="button"
        tabindex="0"
        aria-label="面试安排，查看待确认、待面试和结果状态"
        @tap="runMockNavigation({ type: 'records', tab: '面试' })"
      >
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

    <MessageFab :unread-count="unreadCount" @tap="messageOpen = true" />
    <MessagePanel :open="messageOpen" :messages="messageData.items" @close="messageOpen = false" @mark-all-read="markAllRead" @open-message="openMessage" />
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

.ny-large-text.profile-page .profile-page__section {
  border-radius: 36rpx;
  padding: 40rpx 32rpx;
}
</style>
