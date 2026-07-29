<script setup lang="ts">
import EntityAvatar from '@/components/EntityAvatar.vue';
import type { ProfileOverview } from '@/types/models';

defineProps<{
  profile: ProfileOverview;
}>();

defineEmits<{
  tap: [];
  avatarTap: [];
}>();
</script>

<template>
  <view class="profile-account-card ny-card" role="button" tabindex="0" aria-label="编辑个人信息" @tap="$emit('tap')">
    <EntityAvatar
      @tap.stop="$emit('avatarTap')"
      :fallback-text="profile.avatarText"
      :image-url="profile.avatarUrl"
      kind="user"
      :name="profile.name"
      shape="circle"
      size="large"
    />
    <view class="profile-account-card__copy">
      <text class="profile-account-card__name">{{ profile.name }}</text>
      <text v-if="profile.disabilityType || profile.disabilityLevel" class="profile-account-card__disability-info">
        {{ [profile.disabilityType, profile.disabilityLevel].filter(Boolean).join(' · ') }}
      </text>
    </view>
    <text class="profile-account-card__chevron" aria-hidden="true">›</text>
  </view>
</template>

<style scoped lang="scss">
.profile-account-card {
  display: flex;
  align-items: center;
  gap: 24rpx;
  padding: 32rpx;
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

.profile-account-card__disability-info {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.profile-account-card__chevron {
  flex: none;
  color: var(--ny-color-text-muted);
  font-size: 48rpx;
  line-height: 1;
}
</style>
