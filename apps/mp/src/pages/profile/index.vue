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
import RuntimeState from '@/components/RuntimeState.vue';
import { getMessages, loadMessagesWithState, readAllMessages, readMessage } from '@/adapters/message-adapter';
import { loadProfileTodoSummary } from '@/adapters/me-overview-adapter';
import { clearMiniappSession } from '@/adapters/miniapp-session';
import { loadProfileOverviewWithCertificationStatus } from '@/adapters/profile-adapter';
import { navigateMessage, runMockNavigation } from '@/adapters/mp-navigation';
import { useLargeText } from '@/composables/useLargeText';
import type { ProfileAction, ProfileOverview, ProfileTodoSummary as ProfileTodoSummaryViewModel, RuntimeStateCopy } from '@/types/models';

const profile = ref<ProfileOverview>();
const messageData = ref(getMessages());
const todoSummary = ref<ProfileTodoSummaryViewModel>();
const commonActions: ProfileAction[] = [];
const settings: ProfileAction[] = [
  { id: 'reset-password', label: '重置密码', target: { type: 'resetPassword' } },
  { id: 'large-text', label: '大字模式', target: { type: 'messages' } },
  { id: 'notifications', label: '通知设置', target: { type: 'messages' } },
  { id: 'service', label: '联系客服', target: { type: 'messages' } },
  { id: 'logout', label: '退出登录', target: { type: 'login' } }
];
const profileRuntimeCopy = ref<RuntimeStateCopy | undefined>({
  state: 'loading',
  title: '正在加载个人资料',
  description: '正在同步个人资料和求职概览，请稍候。'
});
const contactOpen = ref(false);
const messageOpen = ref(false);
const { largeTextEnabled, toggleLargeText } = useLargeText();
const unreadCount = computed(() => messageData.value.items.filter((item) => item.unread).length);

onLoad(() => {
  void refreshProfileRuntime();
});

async function refreshProfileRuntime() {
  profileRuntimeCopy.value = {
    state: 'loading',
    title: '正在加载个人资料',
    description: '正在同步个人资料和求职概览，请稍候。'
  };
  try {
    const nextProfile = await loadProfileOverviewWithCertificationStatus();
    const [nextMessages, nextTodoSummary] = await Promise.all([
      loadMessagesWithState(),
      loadProfileTodoSummary(nextProfile)
    ]);
    profile.value = nextProfile;
    messageData.value = nextMessages.data;
    todoSummary.value = nextTodoSummary;
    profileRuntimeCopy.value = undefined;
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

  runMockNavigation(item.target);
}

async function openMessage(item: (typeof messageData.value.items)[number]) {
  messageData.value = await readMessage(item.id);

  messageOpen.value = false;
  navigateMessage(item);
}

async function markAllRead() {
  messageData.value = await readAllMessages();
}
</script>

<template>
  <view class="ny-page profile-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <RuntimeState v-if="profileRuntimeCopy" :copy="profileRuntimeCopy" @action="retryProfileRuntime" />

    <template v-else-if="profile && todoSummary && largeTextEnabled">
      <ProfileLargeModeView
        :common-actions="commonActions"
        :large-text-enabled="largeTextEnabled"
        :profile="profile"
        :todo-summary="todoSummary"
        @action-tap="runMockNavigation"
        @certification-tap="runMockNavigation(profile.disabilityCertificationEntry.target)"
        @todo-tap="(item) => runMockNavigation(item.target)"
        @large-text-tap="handleSettingTap({ id: 'large-text', label: '大字模式', target: { type: 'messages' } })"
        @toggle-large-text="toggleLargeTextMode"
      />
    </template>

    <template v-else-if="profile && todoSummary">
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
