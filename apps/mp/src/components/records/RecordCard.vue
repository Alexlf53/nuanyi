<script setup lang="ts">
import StatusBadge from '@/components/StatusBadge.vue';
import type { ApplicationRecord, BrowseRecord } from '@/types/models';

defineProps<{
  item: ApplicationRecord | BrowseRecord;
  mode: 'application' | 'browse' | 'interview';
}>();

defineEmits<{
  tap: [];
}>();

function isApplicationRecord(item: ApplicationRecord | BrowseRecord): item is ApplicationRecord {
  return 'statusText' in item;
}
</script>

<template>
  <view class="record-card ny-card" @tap="$emit('tap')">
    <view class="record-card__main">
      <text class="record-card__job">{{ item.job.title }}</text>
      <StatusBadge
        v-if="mode === 'interview' && isApplicationRecord(item) && item.interview"
        :text="item.interview.statusView.label"
        :tone="item.interview.statusView.tone"
      />
      <text v-else class="record-card__salary">{{ item.job.salaryRange }}</text>
    </view>

    <template v-if="mode === 'browse'">
      <text class="record-card__meta">{{ item.job.companyName }} · {{ item.job.workDistrict }}</text>
      <text class="record-card__time">浏览时间：{{ (item as BrowseRecord).browsedAt }}</text>
    </template>

    <template v-else-if="isApplicationRecord(item)">
      <template v-if="mode === 'interview'">
        <text class="record-card__meta">{{ item.job.companyName }} · {{ item.interview?.method }} · {{ item.interview?.addressOrLink }}</text>
        <text v-if="item.interview" class="record-card__meta">{{ item.interview.statusView.description }}</text>
        <text class="record-card__time">面试时间：{{ item.interview?.time }}</text>
        <text class="record-card__link">查看投递详情和面试安排</text>
      </template>
      <template v-else>
        <text class="record-card__meta">{{ item.job.companyName }} · {{ item.job.workDistrict }}</text>
        <view class="record-card__status-line">
          <StatusBadge :text="item.statusText" :tone="item.statusTone" />
          <text class="record-card__time">投递：{{ item.submittedAt }}</text>
        </view>
        <view v-if="item.interview" class="record-card__interview-line">
          <StatusBadge :text="item.interview.statusView.label" :tone="item.interview.statusView.tone" />
          <text>{{ item.interview.statusView.description }}</text>
        </view>
      </template>
    </template>
  </view>
</template>

<style scoped lang="scss">
.record-card {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
  padding: 28rpx;
}

.record-card__main,
.record-card__status-line {
  display: flex;
  align-items: flex-start;
  gap: 20rpx;
}

.record-card__main {
  justify-content: space-between;
}

.record-card__status-line {
  flex-wrap: wrap;
  justify-content: flex-start;
}

.record-card__job {
  min-width: 0;
  flex: 1;
  color: var(--ny-color-title);
  font-size: var(--ny-font-section-size);
  font-weight: 900;
  line-height: var(--ny-font-section-line);
}

.record-card__salary {
  flex-shrink: 0;
  color: var(--ny-color-primary);
  font-size: var(--ny-font-body-size);
  font-weight: 900;
  line-height: var(--ny-font-body-line);
}

.record-card__meta,
.record-card__time {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.record-card__time {
  color: var(--ny-color-text-muted);
}

.record-card__interview-line {
  display: flex;
  align-items: flex-start;
  gap: 14rpx;
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.record-card__link {
  color: var(--ny-color-primary);
  font-size: var(--ny-font-secondary-size);
  font-weight: 800;
  line-height: var(--ny-font-secondary-line);
}

:global(.ny-large-text.records-page) .record-card {
  gap: 24rpx;
  border-radius: 36rpx;
  padding: 40rpx 32rpx;
}

:global(.ny-large-text.records-page) .record-card__main {
  flex-direction: row;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20rpx;
}

:global(.ny-large-text.records-page) .record-card__job {
  min-width: 0;
  flex: 1;
  font-size: var(--ny-font-job-title-size);
  line-height: var(--ny-font-job-title-line);
}

:global(.ny-large-text.records-page) .record-card__salary {
  width: 184rpx;
  flex: 0 0 184rpx;
  font-size: 44rpx;
  line-height: 56rpx;
  text-align: right;
}

:global(.ny-large-text.records-page) .record-card__status-line {
  flex-direction: row;
  gap: 20rpx;
}
</style>
