<script setup lang="ts">
import StatusBadge from '@/components/StatusBadge.vue';
import type { ProfileOverview } from '@/types/models';

defineProps<{
  profile: ProfileOverview;
}>();
</script>

<template>
  <view class="profile-account-card ny-card">
    <view class="profile-account-card__avatar" :aria-label="`${profile.name}头像`">{{ profile.avatarText }}</view>
    <view class="profile-account-card__copy">
      <text class="profile-account-card__name">{{ profile.name }}</text>
      <view class="profile-account-card__badges">
        <StatusBadge :text="profile.realNameAuthStatus" :tone="profile.realNameAuthStatusTone" />
        <StatusBadge :text="profile.disabilityAuthStatus" :tone="profile.disabilityAuthStatusTone" />
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.profile-account-card {
  display: flex;
  align-items: center;
  gap: 24rpx;
  padding: 32rpx;
}

.profile-account-card__avatar {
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

.profile-account-card__copy {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 18rpx;
}

.profile-account-card__name {
  color: var(--ny-color-title);
  font-size: var(--ny-font-title-size);
  font-weight: 900;
  line-height: var(--ny-font-title-line);
}

.profile-account-card__badges {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  flex-wrap: wrap;
  gap: 16rpx;
}
</style>
