<script setup lang="ts">
import { computed } from 'vue';
import { getEntityAvatarText, type EntityAvatarKind } from '@/utils/entity-avatar';

const props = withDefaults(defineProps<{
  imageUrl?: string;
  name: string;
  fallbackText?: string;
  kind?: EntityAvatarKind;
  size?: 'small' | 'medium' | 'large';
  shape?: 'circle' | 'rounded';
}>(), {
  kind: 'company',
  size: 'medium',
  shape: 'rounded'
});

const resolvedImageUrl = computed(() => props.imageUrl?.trim() ?? '');
const fallbackText = computed(() => getEntityAvatarText(props.name, props.kind, props.fallbackText));
</script>

<template>
  <view
    class="entity-avatar"
    :class="[`entity-avatar--${kind}`, `entity-avatar--${size}`, `entity-avatar--${shape}`]"
    :aria-label="`${name}${kind === 'company' ? '企业标识' : '头像'}`"
  >
    <image v-if="resolvedImageUrl" class="entity-avatar__image" :src="resolvedImageUrl" mode="aspectFill" />
    <text v-else class="entity-avatar__text">{{ fallbackText }}</text>
  </view>
</template>

<style scoped lang="scss">
.entity-avatar {
  display: flex;
  overflow: hidden;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  background: var(--ny-color-primary-light);
  color: var(--ny-color-primary);
  font-weight: 900;
  text-align: center;
}

.entity-avatar--user {
  background: var(--ny-color-primary);
  color: var(--ny-color-on-primary);
}

.entity-avatar--small {
  width: 72rpx;
  height: 72rpx;
  font-size: 24rpx;
  line-height: 30rpx;
}

.entity-avatar--medium {
  width: 88rpx;
  height: 88rpx;
  font-size: 24rpx;
  line-height: 30rpx;
}

.entity-avatar--large {
  width: 112rpx;
  height: 112rpx;
  font-size: 36rpx;
  line-height: 44rpx;
}

.entity-avatar--circle {
  border-radius: var(--ny-radius-pill);
}

.entity-avatar--rounded {
  border-radius: var(--ny-radius-control);
}

.entity-avatar__image {
  width: 100%;
  height: 100%;
}

.entity-avatar__text {
  padding: 0 8rpx;
  word-break: keep-all;
}
</style>
