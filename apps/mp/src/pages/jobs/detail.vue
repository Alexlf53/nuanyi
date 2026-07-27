<script setup lang="ts">
import { computed, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import BottomActionBar from '@/components/BottomActionBar.vue';
import EntityAvatar from '@/components/EntityAvatar.vue';
import RuntimeState from '@/components/RuntimeState.vue';
import StatusBadge from '@/components/StatusBadge.vue';
import { loadCompanyDetail, mergeJobEmployeeBenefits, type CompanyDetailViewModel } from '@/adapters/company-detail-adapter';
import { getJobDetail, loadJobDetailWithState } from '@/adapters/job-adapter';
import { useLargeText } from '@/composables/useLargeText';
import jobLocationStaticMap from '@/static/jobs/job-location-static-map.png';
import type { JobSummary, RuntimeStateCopy } from '@/types/models';

const job = ref<JobSummary | undefined>(getJobDetail());
const companyDetail = ref<CompanyDetailViewModel>();
const jobId = ref<string>();
const loading = ref(true);
const openingCheck = ref(false);
const runtimeCopy = ref<RuntimeStateCopy | undefined>();
const runtimeActionKind = ref<'back' | 'retry'>('back');
const jobDetail = computed(() => job.value);
const visibleTags = computed(() => job.value?.tags.length ? job.value.tags : ['岗位标签待同步']);
const employeeBenefitTags = computed(() => job.value
  ? mergeJobEmployeeBenefits(job.value.benefits, companyDetail.value)
  : []);
const distanceCopy = computed(() => job.value?.distanceText && job.value.distanceText !== '距离待同步' ? `距离约 ${job.value.distanceText}` : '距离待同步');
const jobInfoSummary = computed(() => {
  if (!job.value) {
    return '先看岗位要求，再看工作安排。';
  }

  return `${job.value.workDistrict} · ${job.value.experienceRequirement} · ${job.value.educationRequirement} · ${job.value.headcountText}`;
});
const primaryActionText = computed(() => openingCheck.value ? '正在打开' : '查看投递条件');
const { largeTextEnabled } = useLargeText();
const loadingStateCopy: RuntimeStateCopy = {
  state: 'loading',
  title: '正在加载职位',
  description: '正在加载职位信息，请稍候。'
};

onLoad((query) => {
  jobId.value = typeof query?.id === 'string' ? query.id : typeof query?.jobId === 'string' ? query.jobId : undefined;
  void refreshJobDetail();
});

async function refreshJobDetail() {
  loading.value = true;
  companyDetail.value = undefined;
  const result = await loadJobDetailWithState(jobId.value);
  job.value = result.data;
  runtimeCopy.value = result.source === 'api' ? undefined : result.runtimeCopy;
  runtimeActionKind.value = result.actionKind ?? 'back';
  loading.value = false;

  if (result.data?.companyId && result.data.companyId !== 'company-id-pending') {
    try {
      companyDetail.value = await loadCompanyDetail(result.data.companyId);
    } catch {
      // 企业公开资料异常不影响已成功读取的职位详情，保留职位福利展示。
    }
  }
}

function goCheck() {
  if (openingCheck.value) {
    return;
  }

  if (!job.value) {
    uni.showToast({ title: '职位信息暂不可用', icon: 'none' });
    uni.switchTab({ url: '/pages/jobs/index' });
    return;
  }

  openingCheck.value = true;
  uni.showToast({ title: '正在打开投递条件', icon: 'none' });
  uni.navigateTo({
    url: `/pages/applications/check?jobId=${job.value.id}`,
    complete: () => {
      openingCheck.value = false;
    }
  });
}

function goJobs() {
  uni.switchTab({ url: '/pages/jobs/index' });
}

function openCompanyDetail() {
  if (!job.value?.companyId || job.value.companyId === 'company-id-pending') return;
  uni.navigateTo({ url: `/pages/company/detail?companyId=${encodeURIComponent(job.value.companyId)}&companyName=${encodeURIComponent(job.value.companyName)}` });
}

function handleRuntimeAction() {
  if (runtimeActionKind.value === 'retry') {
    void refreshJobDetail();
    return;
  }

  goJobs();
}
</script>

<template>
  <view class="ny-page job-detail" :class="{ 'ny-large-text': largeTextEnabled }">
    <RuntimeState v-if="loading" :copy="loadingStateCopy" />

    <RuntimeState v-else-if="runtimeCopy" :copy="runtimeCopy" @action="handleRuntimeAction" />

    <template v-else-if="jobDetail">
      <view class="job-detail__hero ny-card">
        <view class="job-detail__headline">
          <text class="job-detail__title">{{ jobDetail.title }}</text>
          <text class="job-detail__salary">{{ jobDetail.salaryRange }}</text>
        </view>
        <text v-if="jobDetail.standardJobName" class="job-detail__meta">标准职位：{{ jobDetail.standardJobName }}</text>
        <text class="job-detail__meta">{{ jobDetail.companyName }} · {{ jobDetail.workDistrict }} · {{ jobDetail.experienceRequirement }} · {{ jobDetail.educationRequirement }}</text>
        <text class="job-detail__meta">薪资以企业发布信息为准 · {{ jobDetail.publishedAtText }}</text>
        <StatusBadge :text="jobDetail.statusText" tone="success" />
        <text class="job-detail__status-copy">{{ jobDetail.statusDescription }}</text>
      </view>

      <view class="job-detail__section ny-card" role="region" aria-label="岗位信息">
        <text class="ny-section-title">岗位信息</text>
        <text class="job-detail__summary">{{ jobInfoSummary }}</text>
        <view class="job-detail__facts">
          <text>经验要求：{{ jobDetail.experienceRequirement }}</text>
          <text>学历要求：{{ jobDetail.educationRequirement }}</text>
          <text>工作城市：{{ jobDetail.workDistrict }}</text>
        </view>
        <view class="job-detail__tags">
          <text v-for="tag in visibleTags" :key="tag" class="job-detail__tag">{{ tag }}</text>
        </view>
        <text class="job-detail__body">{{ jobDetail.detail }}</text>
      </view>

      <view v-if="employeeBenefitTags.length" class="job-detail__section ny-card" role="region" aria-label="员工福利">
        <text class="ny-section-title">员工福利</text>
        <view class="job-detail__tags">
          <text v-for="tag in employeeBenefitTags" :key="tag" class="job-detail__tag">{{ tag }}</text>
        </view>
      </view>

      <view class="job-detail__section ny-card" role="region" aria-label="工作信息">
        <text class="ny-section-title">工作信息</text>
        <view class="job-detail__facts">
          <text>招聘人数：{{ jobDetail.headcountText }}</text>
          <text>工作时间：{{ jobDetail.workTime }}</text>
          <text>发布时间：{{ jobDetail.publishedAtText }}</text>
          <text>薪资月数：{{ jobDetail.salaryMonths ? `${jobDetail.salaryMonths}薪` : '以企业发布信息为准' }}</text>
        </view>
      </view>

      <view class="job-detail__section ny-card" role="region" aria-label="公司信息">
        <text class="ny-section-title">公司信息</text>
        <view class="job-detail__company">
          <EntityAvatar
            :image-url="jobDetail.companyLogoUrl"
            kind="company"
            :name="jobDetail.companyName"
            shape="rounded"
            size="medium"
          />
          <view class="job-detail__company-copy">
            <text class="job-detail__company-name">{{ jobDetail.companyName }}</text>
            <text class="job-detail__meta">{{ jobDetail.companyCertified ? '已认证' : '未展示认证' }} · {{ jobDetail.companyScale }} · {{ jobDetail.companyIndustry }}</text>
          </view>
        </view>
        <text class="job-detail__body">{{ jobDetail.companyDescription }}</text>
        <button v-if="jobDetail.companyId !== 'company-id-pending'" class="ny-plain-button job-detail__company-link" aria-label="查看公司公开资料" @tap="openCompanyDetail">查看公司公开资料</button>
      </view>

      <view class="job-detail__section ny-card" role="region" aria-label="工作地址">
        <text class="ny-section-title">工作地址</text>
        <view class="job-detail__map" role="img" :aria-label="`工作地点示意图：${jobDetail.workAddressDetail}`">
          <image class="job-detail__map-image" :src="jobLocationStaticMap" mode="aspectFill" />
          <text class="job-detail__map-address">{{ jobDetail.workAddressDetail }}</text>
        </view>
        <text class="job-detail__body">{{ jobDetail.workAddress }} · {{ distanceCopy }}</text>
      </view>

      <view class="job-detail__action-note ny-card">
        <text>先看岗位信息和工作安排，再进入投递条件校验。</text>
      </view>

      <BottomActionBar
        aria-label="职位详情操作"
        :primary-disabled="openingCheck"
        :primary-text="primaryActionText"
        secondary-text="返回职位首页"
        layout="row"
        @primary="goCheck"
        @secondary="goJobs"
      />
    </template>
  </view>
</template>

<style scoped lang="scss">
.job-detail {
  display: flex;
  flex-direction: column;
  gap: var(--ny-space-3);
  padding: 20rpx var(--ny-page-padding-x) 220rpx;
}

.job-detail__hero,
.job-detail__section,
.job-detail__action-note {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  padding: 32rpx;
}

.job-detail__headline {
  display: flex;
  align-items: flex-start;
  gap: 20rpx;
}

.job-detail__title {
  flex: 1;
  color: var(--ny-color-title);
  font-size: var(--ny-font-title-size);
  font-weight: 900;
  line-height: var(--ny-font-title-line);
}

.job-detail__salary {
  flex-shrink: 0;
  color: var(--ny-color-primary);
  font-size: var(--ny-font-job-salary-size);
  font-weight: 900;
  line-height: var(--ny-font-job-salary-line);
}

.job-detail__meta,
.job-detail__body,
.job-detail__facts,
.job-detail__summary,
.job-detail__status-copy,
.job-detail__action-note {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-secondary-size);
  line-height: var(--ny-font-secondary-line);
}

.job-detail__summary {
  color: var(--ny-color-title);
  font-weight: 800;
}

.job-detail__status-copy {
  color: var(--ny-color-text-muted);
}

.job-detail__facts {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.job-detail__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.job-detail__tag {
  border-radius: var(--ny-radius-control);
  background: var(--ny-color-filter-bg);
  color: #5F666D;
  font-size: var(--ny-font-tag-size);
  line-height: var(--ny-font-tag-line);
  padding: 8rpx 18rpx;
}

.job-detail__company {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.job-detail__company-copy {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 4rpx;
}

.job-detail__company-name {
  color: var(--ny-color-title);
  font-size: var(--ny-font-body-size);
  font-weight: 800;
  line-height: var(--ny-font-body-line);
}

.job-detail__company-link { align-self: flex-start; }

.job-detail__map {
  position: relative;
  height: 360rpx;
  overflow: hidden;
  border-radius: var(--ny-radius-control);
  background: var(--ny-color-filter-bg);
}

.job-detail__map-image {
  width: 100%;
  height: 100%;
}

.job-detail__map-address {
  position: absolute;
  top: 12%;
  left: 50%;
  max-width: calc(100% - 48rpx);
  transform: translateX(-50%);
  border-radius: var(--ny-radius-control);
  background: rgba(255, 255, 255, 0.94);
  color: var(--ny-color-title);
  font-size: var(--ny-font-assist-size);
  font-weight: 700;
  line-height: var(--ny-font-assist-line);
  padding: 10rpx 16rpx;
  text-align: center;
}

.ny-large-text.job-detail {
  gap: 32rpx;
  padding: 24rpx 32rpx 248rpx;
}

.ny-large-text.job-detail .job-detail__hero,
.ny-large-text.job-detail .job-detail__section,
.ny-large-text.job-detail .job-detail__action-note,
.ny-large-text.job-detail :deep(.runtime-state) {
  gap: 28rpx;
  border-radius: 40rpx;
  padding: 40rpx 32rpx;
}

.ny-large-text.job-detail .job-detail__headline {
  flex-direction: column;
  gap: 20rpx;
}

.ny-large-text.job-detail .job-detail__title {
  min-width: 0;
  flex: 1;
  font-size: 54rpx;
  line-height: 70rpx;
}

.ny-large-text.job-detail .job-detail__salary {
  width: auto;
  max-width: 100%;
  flex: none;
  font-size: 48rpx;
  line-height: 60rpx;
  text-align: left;
}

.ny-large-text.job-detail .job-detail__body {
  font-size: 40rpx;
  line-height: 64rpx;
}

.ny-large-text.job-detail .job-detail__tag {
  border-radius: 20rpx;
  padding: 6rpx 18rpx;
}

.ny-large-text.job-detail .job-detail__company {
  align-items: flex-start;
  flex-direction: column;
}

.ny-large-text.job-detail .job-detail__map {
  height: 460rpx;
}

.ny-large-text.job-detail .job-detail__map-address {
  max-width: calc(100% - 64rpx);
  font-size: 32rpx;
  line-height: 46rpx;
  padding: 14rpx 20rpx;
}

</style>
