<script setup lang="ts">
import type { ApplicationRecord } from '@/types/models';

defineProps<{
  completion?: ApplicationRecord['resumeSnapshotCompletion'];
}>();

defineEmits<{
  open: [];
}>();
</script>

<template>
  <view class="application-resume-snapshot ny-card">
    <text class="ny-section-title">简历快照</text>
    <text v-if="completion" class="application-resume-snapshot__body">投递时简历快照完整度 {{ completion.score }}%。</text>
    <text v-else class="application-resume-snapshot__body">投递时在线简历快照已生成，快照暂不可查看。</text>
    <button class="ny-plain-button" aria-label="查看简历快照" @tap="$emit('open')">查看简历快照</button>
  </view>
</template>

<style scoped lang="scss">
.application-resume-snapshot {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  padding: 32rpx;
}

.application-resume-snapshot__body {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

:global(.ny-large-text.application-detail) .application-resume-snapshot {
  gap: 32rpx;
  padding: 48rpx 36rpx;
}
</style>
