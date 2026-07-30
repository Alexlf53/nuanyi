<script setup lang="ts">
import EntityAvatar from '@/components/EntityAvatar.vue';

defineProps<{
  name: string;
  avatarText: string;
  avatarUrl?: string;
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
      :fallback-text="avatarText"
      :image-url="avatarUrl"
      kind="user"
      :name="name"
      shape="circle"
      size="large"
    />
    <view class="profile-account-card__copy">
      <text class="profile-account-card__name">{{ name }}</text>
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

.profile-account-card__chevron {
  flex: none;
  color: var(--ny-color-text-muted);
  font-size: 48rpx;
  line-height: 1;
}
</style>
