<script setup lang="ts">
import JobCard from '@/components/JobCard.vue';
import RuntimeState from '@/components/RuntimeState.vue';
import type { JobSummary, RuntimeStateCopy } from '@/types/models';

defineProps<{
  jobs: JobSummary[];
  large: boolean;
  runtimeCopy?: RuntimeStateCopy;
}>();

defineEmits<{
  jobTap: [jobId: string];
  runtimeAction: [];
}>();
</script>

<template>
  <view class="job-list-section">
    <RuntimeState v-if="runtimeCopy" :copy="runtimeCopy" @action="$emit('runtimeAction')" />
    <JobCard v-for="job in jobs" v-else :key="job.id" :job="job" :large="large" @tap="$emit('jobTap', $event)" />
  </view>
</template>

<style scoped lang="scss">
.job-list-section {
  display: flex;
  flex-direction: column;
  gap: var(--jobs-list-gap);
  background: var(--ny-color-page-bg);
  padding: var(--jobs-list-top-gap) var(--ny-page-padding-x) 0;
}

:global(.ny-large-text.jobs-page) .job-list-section {
  gap: 24rpx;
  padding: 24rpx 24rpx 0;
}
</style>
