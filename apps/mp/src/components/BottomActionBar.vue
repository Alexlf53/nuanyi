<script setup lang="ts">
withDefaults(defineProps<{
  primaryText: string;
  secondaryText?: string;
  primaryDisabled?: boolean;
  secondaryDisabled?: boolean;
  ariaLabel?: string;
  layout?: 'single' | 'stacked' | 'row';
  fixed?: boolean;
}>(), {
  ariaLabel: '页面底部操作',
  fixed: true,
  layout: 'single',
  primaryDisabled: false,
  secondaryDisabled: false,
  secondaryText: ''
});

const emit = defineEmits<{
  primary: [];
  secondary: [];
}>();
</script>

<template>
  <view
    class="bottom-action-bar"
    :class="[
      fixed ? 'bottom-action-bar--fixed' : 'bottom-action-bar--inline',
      `bottom-action-bar--layout-${layout}`
    ]"
    :aria-label="ariaLabel"
  >
    <button
      class="ny-primary-button bottom-action-bar__button bottom-action-bar__primary"
      :disabled="primaryDisabled"
      :aria-label="primaryText"
      @tap="emit('primary')"
    >
      {{ primaryText }}
    </button>
    <button
      v-if="secondaryText"
      class="ny-plain-button bottom-action-bar__button bottom-action-bar__secondary"
      :disabled="secondaryDisabled"
      :aria-label="secondaryText"
      @tap="emit('secondary')"
    >
      {{ secondaryText }}
    </button>
  </view>
</template>

<style scoped lang="scss">
.bottom-action-bar {
  display: flex;
  gap: 16rpx;
  border-top: 1rpx solid var(--ny-color-border);
  background: var(--ny-color-card-bg);
  padding: 20rpx 32rpx calc(20rpx + env(safe-area-inset-bottom));
}

.bottom-action-bar--fixed {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 40;
}

.bottom-action-bar--inline {
  border-radius: var(--ny-radius-card);
  border-top: 0;
  padding: 24rpx 32rpx calc(24rpx + env(safe-area-inset-bottom));
}

.bottom-action-bar--layout-single {
  flex-direction: column;
}

.bottom-action-bar--layout-stacked {
  flex-direction: column;
}

.bottom-action-bar--layout-row {
  flex-direction: row;
}

.bottom-action-bar__button {
  width: 100%;
  min-height: 88rpx;
  line-height: 88rpx;
}

.bottom-action-bar--layout-row .bottom-action-bar__button {
  flex: 1;
  min-width: 0;
}

.bottom-action-bar__secondary[disabled],
.bottom-action-bar__primary[disabled] {
  opacity: 0.56;
}

:global(.ny-large-text) .bottom-action-bar {
  flex-direction: column;
  gap: 16rpx;
  padding-top: 16rpx;
  padding-bottom: calc(16rpx + env(safe-area-inset-bottom));
}

:global(.ny-large-text) .bottom-action-bar__button {
  min-height: 96rpx;
  font-size: 34rpx;
  line-height: 96rpx;
}
</style>
