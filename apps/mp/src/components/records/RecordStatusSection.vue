<script setup lang="ts">
import StatusBadge from '@/components/StatusBadge.vue';
import type { ApplicationStatusTone } from '@/types/models';

defineProps<{
  title?: string;
  statusText: string;
  tone: ApplicationStatusTone;
  description: string;
  timeLabel?: string;
  actionHint?: string;
  compact?: boolean;
}>();
</script>

<template>
  <view class="record-status-section" :class="{ 'record-status-section--compact': compact }">
    <view class="record-status-section__head">
      <text v-if="title" class="record-status-section__title">{{ title }}</text>
      <StatusBadge :text="statusText" :tone="tone" />
    </view>
    <text class="record-status-section__description">{{ description }}</text>
    <text v-if="timeLabel" class="record-status-section__meta">{{ timeLabel }}</text>
    <text v-if="actionHint" class="record-status-section__hint">{{ actionHint }}</text>
  </view>
</template>

<style scoped lang="scss">
.record-status-section {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 10rpx;
}

.record-status-section__head {
  display: flex;
  min-width: 0;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16rpx;
}

.record-status-section__title {
  min-width: 0;
  flex: 1;
  color: var(--ny-color-title);
  font-size: var(--ny-font-secondary-size);
  font-weight: 800;
  line-height: var(--ny-font-secondary-line);
}

.record-status-section__description,
.record-status-section__meta,
.record-status-section__hint {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.record-status-section__meta {
  color: var(--ny-color-text-muted);
}

.record-status-section__hint {
  color: var(--ny-color-primary);
  font-weight: 800;
}

.record-status-section--compact {
  gap: 8rpx;
}

:global(.ny-large-text.records-page) .record-status-section,
:global(.ny-large-text.application-detail) .record-status-section {
  gap: 14rpx;
}

:global(.ny-large-text.records-page) .record-status-section__head,
:global(.ny-large-text.application-detail) .record-status-section__head {
  align-items: flex-start;
  flex-direction: column;
}
</style>
