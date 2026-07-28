<script setup lang="ts">
import JobCard from '@/components/JobCard.vue';
import RecordStatusSection from './RecordStatusSection.vue';
import type { ApplicationRecord } from '@/types/models';

defineProps<{
  item: ApplicationRecord;
  mode: 'application' | 'interview';
}>();

defineEmits<{
  tap: [];
}>();
</script>

<template>
  <JobCard
    :aria-label="`${item.job.title}，${item.job.companyName}，查看投递详情`"
    :job="item.job"
    @select="$emit('tap')"
  >
    <template #footer>
      <template v-if="mode === 'interview'">
        <text v-if="item.interview" class="record-card__meta"
          >{{ item.interview.method }} ·
          {{ item.interview.addressOrLink }}</text
        >
        <text v-if="item.statusSourceText" class="record-card__source"
          >{{ item.statusSourceText }} · {{ item.latestRemark }}</text
        >
        <RecordStatusSection
          v-if="item.interview"
          action-hint="查看投递详情和面试安排"
          compact
          :description="
            item.latestRemark ?? item.interview.statusView.description
          "
          :status-text="item.interview.statusView.label"
          :time-label="`更新时间：${item.updatedAt}`"
          :tone="item.interview.statusView.tone"
        />
        <text v-if="item.interview" class="record-card__meta"
          >面试时间：{{ item.interview.time }}</text
        >
      </template>
      <template v-else>
        <text v-if="item.statusSourceText" class="record-card__source"
          >{{ item.statusSourceText }} · {{ item.latestRemark }}</text
        >
        <RecordStatusSection
          v-if="!item.interview"
          compact
          :description="
            item.latestRemark ??
            '先看当前进度和投递时间，面试进展会在企业反馈后同步。'
          "
          :status-text="item.statusText"
          :time-label="`${item.statusSourceText ?? '系统记录'} · 更新时间：${item.updatedAt}`"
          :tone="item.statusTone"
        />
        <RecordStatusSection
          v-if="item.interview"
          compact
          :description="item.interview.statusView.description"
          :status-text="item.interview.statusView.label"
          :tone="item.interview.statusView.tone"
          :time-label="`面试时间：${item.interview.time}`"
        />
      </template>
    </template>
  </JobCard>
</template>

<style scoped lang="scss">
.record-card__meta {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.record-card__source {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  font-weight: 700;
  line-height: var(--ny-font-assist-line);
}
</style>
