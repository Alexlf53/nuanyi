<script setup lang="ts">
import JobCard from '@/components/JobCard.vue';
import type { ApplicationRecord } from '@/types/models';

defineProps<{
  item: ApplicationRecord;
}>();

defineEmits<{
  tap: [];
}>();
</script>

<template>
  <view class="record-card">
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
}
</style>
