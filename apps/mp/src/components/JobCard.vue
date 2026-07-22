<script setup lang="ts">
import { computed } from 'vue';
import EntityAvatar from '@/components/EntityAvatar.vue';
import type { JobSummary } from '@/types/models';

const props = defineProps<{
  job: JobSummary;
  compact?: boolean;
  large?: boolean;
}>();

const emit = defineEmits<{
  tap: [jobId: string];
}>();

const jobRequirementSummary = computed(() => `${props.job.experienceRequirement} · ${props.job.educationRequirement}`);
const jobWorkSummary = computed(() => `${props.job.workDistrict}${props.compact ? '' : ` · ${props.job.workAddress.replace(props.job.workDistrict, '')}`}`);
</script>

<template>
  <view
    class="job-card ny-card"
    :class="{ 'job-card--compact': compact, 'job-card--large': large }"
    role="button"
    tabindex="0"
    :aria-label="`${job.title}，${job.salaryRange}，${job.companyName}，查看职位详情`"
    @tap="emit('tap', job.id)"
  >
    <view class="job-card__headline">
      <text class="job-card__title">{{ job.title }}</text>
      <text class="job-card__salary">{{ job.salaryRange }}</text>
    </view>
    <text v-if="job.standardJobName" class="job-card__standard-name">标准职位：{{ job.standardJobName }}</text>
    <text v-if="job.salaryMonths" class="job-card__salary-months">{{ job.salaryMonths }}薪</text>
    <view class="job-card__company">
      <EntityAvatar
        :image-url="job.companyLogoUrl"
        kind="company"
        :name="job.companyName"
        shape="rounded"
        size="small"
      />
      <view class="job-card__company-copy">
        <text>{{ job.companyName }}</text>
        <text>
          <text v-if="job.companyCertified">已认证 · </text>
          <text>{{ job.companyScale }}</text>
          <text v-if="!compact"> · {{ job.companyIndustry }}</text>
        </text>
      </view>
    </view>
    <text class="job-card__summary">{{ jobRequirementSummary }}</text>
    <view v-if="!compact" class="job-card__tags">
      <text v-for="tag in job.tags.slice(0, 3)" :key="tag" class="job-card__tag">{{ tag }}</text>
    </view>
    <view v-if="job.recommendationReasons.length" class="job-card__recommendation-reasons" aria-label="职位推荐依据">
      <text v-for="reason in job.recommendationReasons" :key="reason" class="job-card__recommendation-reason">{{ reason }}</text>
    </view>
    <view class="job-card__place">
      <text>{{ jobWorkSummary }}</text>
      <text v-if="job.distanceText"> · {{ job.distanceText }}</text>
    </view>
  </view>
</template>

<style scoped lang="scss">
.job-card {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  border-color: rgba(229, 231, 235, 0.82);
  padding: 36rpx 32rpx 34rpx;
  background: var(--ny-color-card-bg);
}

.job-card--compact {
  gap: 18rpx;
  padding: 32rpx 28rpx;
}

.job-card__headline {
  display: flex;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 20rpx;
}

.job-card__title {
  flex: 1;
  min-width: 0;
  color: var(--ny-color-title);
  font-size: var(--ny-font-job-title-size);
  font-weight: 900;
  line-height: var(--ny-font-job-title-line);
}

.job-card__salary {
  flex-shrink: 0;
  color: var(--ny-color-primary);
  font-size: var(--ny-font-job-salary-size);
  font-weight: 900;
  line-height: var(--ny-font-job-salary-line);
  text-align: right;
}

.job-card__standard-name,
.job-card__salary-months {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.job-card__company {
  display: flex;
  align-items: center;
  gap: 16rpx;
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-secondary-size);
  font-weight: 500;
  line-height: var(--ny-font-secondary-line);
}

.job-card__company-copy {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 4rpx;
}

.job-card__summary {
  color: var(--ny-color-title);
  font-size: var(--ny-font-assist-size);
  font-weight: 800;
  line-height: var(--ny-font-assist-line);
}

.job-card__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 18rpx;
}

.job-card__tag {
  border-radius: var(--ny-radius-control);
  background: var(--ny-color-filter-bg);
  color: #5F666D;
  font-size: var(--ny-font-tag-size);
  line-height: var(--ny-font-tag-line);
  padding: 7rpx 18rpx;
}

.job-card__place {
  color: var(--ny-color-text-muted);
  font-size: var(--ny-font-assist-size);
  font-weight: 500;
  line-height: var(--ny-font-assist-line);
}

.job-card__recommendation-reasons {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.job-card__recommendation-reason {
  color: var(--ny-color-primary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.job-card--large {
  gap: 28rpx;
  border-radius: 36rpx;
  padding: 40rpx 32rpx;
}

.job-card--large.job-card--compact {
  gap: 24rpx;
  padding: 36rpx 32rpx;
}

.job-card--large .job-card__headline {
  flex-direction: column;
  align-items: flex-start;
  gap: 20rpx;
}

.job-card--large .job-card__title {
  min-width: 0;
  flex: 1;
}

.job-card--large .job-card__salary {
  width: auto;
  max-width: 100%;
  flex: none;
  margin-left: 0;
  text-align: left;
}

.job-card--large .job-card__tags {
  gap: 14rpx;
}

.job-card--large .job-card__tag {
  padding: 4rpx 16rpx;
  line-height: 44rpx;
}

.job-card--large .job-card__company,
.job-card--large .job-card__place {
  word-break: break-all;
}
</style>
