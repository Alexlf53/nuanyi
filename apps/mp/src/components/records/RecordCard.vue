<script setup lang="ts">
import JobCard from '@/components/JobCard.vue';
import type { ApplicationRecord } from '@/types/models';

defineProps<{
  item: ApplicationRecord;
  showInterviewArrangement?: boolean;
}>();

defineEmits<{
  tap: [];
  viewInterview: [];
}>();
</script>

<template>
  <view class="record-card">
    <view v-if="showInterviewArrangement" class="record-card__interview-title">
      <text>已邀约面试</text>
      <button class="record-card__interview-view" aria-label="查看面试安排" @tap.stop="$emit('viewInterview')">查看</button>
    </view>
    <JobCard
      :aria-label="`${item.job.title}，${item.job.companyName}，查看投递详情`"
      :job="item.job"
      @select="$emit('tap')"
    />
  </view>
</template>

<style scoped lang="scss">
.record-card {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.record-card__interview-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: var(--ny-color-title);
  font-size: var(--ny-font-secondary-size);
  font-weight: 800;
  line-height: var(--ny-font-secondary-line);
  padding: 0 32rpx;
}

.record-card__interview-view {
  margin: 0;
  border: 0;
  background: transparent;
  color: var(--ny-color-primary);
  font-size: var(--ny-font-secondary-size);
  font-weight: 600;
  line-height: var(--ny-font-secondary-line);
  padding: 0;
}

.record-card__interview-view::after {
  border: 0;
}
</style>
