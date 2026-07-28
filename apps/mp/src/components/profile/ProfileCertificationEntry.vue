<script setup lang="ts">
import type { ProfileOverview } from '@/types/models';

defineProps<{
  entry: ProfileOverview['disabilityCertificationEntry'];
}>();

defineEmits<{
  tap: [];
}>();
</script>

<template>
  <view
    class="profile-cert-entry ny-card"
    role="button"
    tabindex="0"
    :aria-label="`${entry.title}，${entry.actionText}`"
    @tap="$emit('tap')"
  >
    <view class="profile-cert-entry__head">
      <text class="profile-cert-entry__title">{{ entry.title }}</text>
      <text class="profile-cert-entry__action">{{ entry.actionText }}</text>
    </view>
  </view>
</template>

<style scoped lang="scss">
.profile-cert-entry {
  display: flex;
  min-width: 0;
  flex: none;
  flex-direction: column;
  gap: 0;
  padding: 32rpx;
}

.profile-cert-entry__head {
  display: flex;
  min-width: 0;
  align-items: center;
  justify-content: space-between;
  gap: 18rpx;
}

.profile-cert-entry__title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-section-size);
  font-weight: 800;
  line-height: var(--ny-font-section-line);
}

.profile-cert-entry__action {
  flex-shrink: 0;
  color: var(--ny-color-primary);
  font-size: var(--ny-font-assist-size);
  font-weight: 800;
  line-height: var(--ny-font-assist-line);
}

:global(.ny-large-text.profile-page) .profile-cert-entry {
  width: 100%;
  align-self: stretch;
  border-radius: 40rpx;
  padding: 40rpx 32rpx;
}

:global(.ny-large-text.profile-page) .profile-cert-entry__title {
  font-size: 34rpx;
  line-height: 52rpx;
}

:global(.ny-large-text.profile-page) .profile-cert-entry__action {
  font-size: 30rpx;
  line-height: 46rpx;
}

</style>
