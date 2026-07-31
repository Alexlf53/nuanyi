<script setup lang="ts">
import { computed } from 'vue';
import EntityAvatar from '@/components/EntityAvatar.vue';
import { getJobRequirementTags } from '@/components/job-requirement-tags';
import type { JobSummary } from '@/types/models';

const props = defineProps<{
  job: JobSummary;
  compact?: boolean;
  large?: boolean;
  interactive?: boolean;
  footerVisible?: boolean;
  ariaLabel?: string;
}>();

const emit = defineEmits<{
  select: [jobId: string];
}>();

const jobRequirementTags = computed(() => getJobRequirementTags(props.job.educationRequirement, props.job.experienceRequirement));
const displayTags = computed(() => [
  ...jobRequirementTags.value,
  ...props.job.tags.slice(0, 3)
].slice(0, 5));
const jobWorkSummary = computed(() => props.job.workDistrict || props.job.workCity);
const jobDistanceText = computed(() => props.job.distanceText && props.job.distanceText !== '距离待同步'
  ? `距住址${props.job.distanceText}`
  : '');
const companyMeta = computed(() => [props.job.companyScale, props.job.companyIndustry]
  .filter((value) => !value.endsWith('待同步'))
  .join(' · '));

function selectJob() {
  if (props.interactive !== false) {
    emit('select', props.job.id);
  }
}
</script>

<template>
  <view
    class="job-card ny-card"
    :class="{ 'job-card--compact': compact, 'job-card--large': large }"
    :role="interactive === false ? undefined : 'button'"
    :tabindex="interactive === false ? undefined : 0"
    :aria-label="interactive === false ? undefined : ariaLabel ?? `${job.title}，${job.salaryRange}，${job.companyName}，查看职位详情`"
    @tap="selectJob"
  >
    <view class="job-card__headline">
      <text class="job-card__title">{{ job.title }}</text>
      <text class="job-card__salary">{{ job.salaryRange }}</text>
    </view>
    <view class="job-card__company">
      <EntityAvatar
        :image-url="job.companyLogoUrl"
        kind="company"
        :name="job.companyName"
        shape="rounded"
        size="small"
      />
      <view class="job-card__company-copy">
        <text class="job-card__company-name">{{ job.companyName }}</text>
        <text v-if="companyMeta" class="job-card__company-meta">
          <text v-if="job.companyCertified">已认证 · </text>{{ companyMeta }}
        </text>
      </view>
    </view>
    <view v-if="!compact" class="job-card__tags">
      <text v-for="(tag, index) in displayTags" :key="index" class="job-card__tag">{{ tag }}</text>
    </view>
    <view class="job-card__place">
      <text class="job-card__work-location">{{ jobWorkSummary }}</text>
      <text v-if="jobDistanceText" class="job-card__distance">{{ jobDistanceText }}</text>
    </view>
    <view v-if="footerVisible !== false && $slots.footer" class="job-card__footer">
      <slot name="footer" />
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
  align-self: flex-start;
  flex-shrink: 0;
  color: var(--ny-color-primary);
  font-size: 30rpx;
  font-weight: 900;
  line-height: 42rpx;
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
  justify-content: center;
  gap: 4rpx;
}

.job-card__company-name {
  color: var(--ny-color-text-strong);
  font-size: 30rpx;
  font-weight: 700;
  line-height: 42rpx;
}

.job-card__company-meta {
  color: var(--ny-color-text-muted);
  font-size: 24rpx;
  line-height: 34rpx;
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
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  color: var(--ny-color-text-muted);
  font-size: var(--ny-font-assist-size);
  font-weight: 500;
  line-height: var(--ny-font-assist-line);
}

.job-card__work-location {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.job-card__distance {
  flex-shrink: 0;
  white-space: nowrap;
}

.job-card__footer {
  border-top: 1rpx solid rgba(229, 231, 235, 0.82);
  padding-top: 20rpx;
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
  font-size: 38rpx;
  line-height: 52rpx;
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
