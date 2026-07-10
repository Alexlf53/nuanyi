<script setup lang="ts">
import EntityAvatar from '@/components/EntityAvatar.vue';
import StatusBadge from '@/components/StatusBadge.vue';
import RecordStatusSection from './RecordStatusSection.vue';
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
  <view
    class="record-card ny-card"
    role="button"
    tabindex="0"
    :aria-label="`${item.job.title}，${item.job.companyName}，${mode === 'browse' ? '查看职位详情' : '查看投递详情'}`"
    @tap="$emit('tap')"
  >
    <view class="record-card__main">
      <EntityAvatar
        :image-url="item.job.companyLogoUrl"
        kind="company"
        :name="item.job.companyName"
        shape="rounded"
        size="small"
      />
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
        <text v-if="item.statusSourceText" class="record-card__source">{{ item.statusSourceText }} · {{ item.latestRemark }}</text>
        <RecordStatusSection
          v-if="item.interview"
          action-hint="查看投递详情和面试安排"
          compact
          :description="item.latestRemark ?? item.interview.statusView.description"
          :status-text="item.interview.statusView.label"
          :time-label="`更新时间：${item.updatedAt}`"
          :tone="item.interview.statusView.tone"
        />
        <text v-if="item.interview" class="record-card__meta">面试时间：{{ item.interview.time }}</text>
      </template>
      <template v-else>
        <text class="record-card__meta">{{ item.job.companyName }} · {{ item.job.workDistrict }}</text>
        <text class="record-card__summary">当前进度：{{ item.statusText }}</text>
        <text v-if="item.statusSourceText" class="record-card__source">{{ item.statusSourceText }} · {{ item.latestRemark }}</text>
        <RecordStatusSection
          compact
          :description="item.latestRemark ?? '先看当前进度和投递时间，面试进展会在企业反馈后同步。'"
          :status-text="item.statusText"
          :time-label="`${item.statusSourceText ?? '系统记录'} · 更新时间：${item.updatedAt}`"
          :tone="item.statusTone"
        />
        <RecordStatusSection
          v-if="item.interview"
          compact
          :description="`面试结果摘要：${item.interview.statusView.description}`"
          :status-text="`面试${item.interview.statusView.label}`"
          :tone="item.interview.statusView.tone"
          :time-label="`面试时间：${item.interview.time}`"
        />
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

.record-card__main {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.record-card__main {
  justify-content: space-between;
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

.record-card__meta {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.record-card__summary {
  color: var(--ny-color-title);
  font-size: var(--ny-font-assist-size);
  font-weight: 800;
  line-height: var(--ny-font-assist-line);
}

.record-card__source {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  font-weight: 700;
  line-height: var(--ny-font-assist-line);
}

:global(.ny-large-text.records-page) .record-card {
  gap: 24rpx;
  border-radius: 36rpx;
  padding: 40rpx 32rpx;
}

:global(.ny-large-text.records-page) .record-card__main {
  flex-direction: column;
  align-items: flex-start;
  gap: 20rpx;
}

:global(.ny-large-text.records-page) .record-card__job {
  min-width: 0;
  flex: 1;
  font-size: var(--ny-font-job-title-size);
  line-height: var(--ny-font-job-title-line);
}

:global(.ny-large-text.records-page) .record-card__salary {
  width: auto;
  max-width: 100%;
  flex: none;
  font-size: 44rpx;
  line-height: 56rpx;
  text-align: left;
}

</style>
