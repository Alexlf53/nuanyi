<script setup lang="ts">
import type { ApplicationStatusTone } from '@/types/models';

defineProps<{
  text: string;
  tone?: ApplicationStatusTone;
}>();
</script>

<template>
  <text class="status-badge" :class="`status-badge--${tone ?? 'info'}`">{{ text }}</text>
</template>

<style scoped lang="scss">
.status-badge {
  display: inline-flex;
  max-width: 100%;
  min-height: 40rpx;
  align-items: center;
  border-radius: var(--ny-radius-control);
  padding: 4rpx 12rpx;
  font-size: var(--ny-font-tag-size);
  font-weight: 700;
  line-height: var(--ny-font-tag-line);
  overflow-wrap: anywhere;
  white-space: normal;
  word-break: break-word;
}

.status-badge--info {
  background: var(--ny-color-primary-light);
  color: var(--ny-color-primary);
}

.status-badge--warning {
  background: var(--ny-color-warning-bg);
  color: var(--ny-color-warning);
}

.status-badge--success {
  background: var(--ny-color-success-bg);
  color: var(--ny-color-success);
}

.status-badge--error {
  background: var(--ny-color-error-bg);
  color: var(--ny-color-error);
}

.status-badge--muted {
  background: var(--ny-color-filter-bg);
  color: var(--ny-color-text-secondary);
}
</style>
