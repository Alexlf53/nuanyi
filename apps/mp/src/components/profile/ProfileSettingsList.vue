<script setup lang="ts">
import ProfileLargeTextSwitch from '@/components/profile/ProfileLargeTextSwitch.vue';
import type { ProfileAction } from '@/types/models';

defineProps<{
  largeTextEnabled: boolean;
  settings: ProfileAction[];
}>();

defineEmits<{
  settingTap: [item: ProfileAction];
  toggleLargeText: [];
}>();
</script>

<template>
  <view>
    <view
      v-for="item in settings"
      :key="item.id"
      class="profile-settings-list__row"
      role="button"
      :aria-label="item.label"
      @tap="$emit('settingTap', item)"
    >
      <text>{{ item.label }}</text>
      <ProfileLargeTextSwitch
        v-if="item.id === 'large-text'"
        :active="largeTextEnabled"
        @toggle="$emit('toggleLargeText')"
      />
      <text v-else class="profile-settings-list__value">›</text>
    </view>
  </view>
</template>

<style scoped lang="scss">
.profile-settings-list__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
  border-bottom: 1rpx solid var(--ny-color-border);
  padding: 20rpx 0;
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.profile-settings-list__row:last-child {
  border-bottom: 0;
}

.profile-settings-list__value {
  flex-shrink: 0;
  color: var(--ny-color-text-muted);
}

</style>
