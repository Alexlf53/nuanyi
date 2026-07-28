<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import BottomActionBar from '@/components/BottomActionBar.vue';
import EntityAvatar from '@/components/EntityAvatar.vue';
import RuntimeState from '@/components/RuntimeState.vue';
import { createApplication, precheckApplication } from '@/adapters/application-adapter';
import { loadCompanyDetail, mergeJobEmployeeBenefits, type CompanyDetailViewModel } from '@/adapters/company-detail-adapter';
import { getNearbyJobDependencyState } from '@/adapters/address-adapter';
import { getJobDetail, loadJobDetailWithState } from '@/adapters/job-adapter';
import { useLargeText } from '@/composables/useLargeText';
import { navigateToMiniappPage } from '@/adapters/mp-navigation';
import type { JobSummary, RuntimeStateCopy } from '@/types/models';

const jobLocationStaticMap = '/static/jobs/job-location-static-map.jpg';

const job = ref<JobSummary | undefined>(getJobDetail());
const companyDetail = ref<CompanyDetailViewModel>();
const jobId = ref<string>();
const loading = ref(true);
const openingCheck = ref(false);
const runtimeCopy = ref<RuntimeStateCopy | undefined>();
const runtimeActionKind = ref<'back' | 'retry'>('back');
const nearbyAddressState = ref(getNearbyJobDependencyState());
const jobDetail = computed(() => job.value);
const employeeBenefitTags = computed(() => job.value
  ? mergeJobEmployeeBenefits(job.value.benefits, companyDetail.value)
  : []);
const companyMetaText = computed(() => {
  if (!job.value) return '';

  return [
    job.value.companyScale === '规模待同步' ? '' : job.value.companyScale,
    job.value.companyIndustry === '行业待同步' ? '' : job.value.companyIndustry,
  ].filter(Boolean).join(' · ');
});
const jobMetaItems = computed(() => {
  if (!job.value) return [];

  return [
    { kind: 'location', label: '工作地点', value: [job.value.workCity, job.value.workDistrict].filter(Boolean).join('·') },
    { kind: 'experience', label: '工作经验', value: job.value.experienceRequirement },
    { kind: 'education', label: '学历要求', value: job.value.educationRequirement },
  ];
});
const residenceDistanceText = computed(() => {
  const distance = job.value?.distanceText.trim();
  if (distance) return `距住址${distance}`;
  return nearbyAddressState.value.state === 'missing-address' ? '未填写住址' : '距离暂不可用';
});
const primaryActionText = computed(() => openingCheck.value ? '正在投递' : '立即投递');
const { largeTextEnabled } = useLargeText();
const loadingStateCopy: RuntimeStateCopy = {
  state: 'loading',
  title: '正在加载职位',
  description: '正在加载职位信息，请稍候。'
};

onLoad((query) => {
  jobId.value = typeof query?.id === 'string' ? query.id : typeof query?.jobId === 'string' ? query.jobId : undefined;
  uni.$on('jobs-address-updated', handleAddressUpdated);
  void refreshJobDetail();
});

onBeforeUnmount(() => {
  uni.$off('jobs-address-updated', handleAddressUpdated);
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

async function goCheck() {
  if (openingCheck.value) {
    return;
  }

  if (!job.value) {
    uni.showToast({ title: '职位信息暂不可用', icon: 'none' });
    uni.switchTab({ url: '/pages/jobs/index' });
    return;
  }

  openingCheck.value = true;
  try {
    const precheck = await precheckApplication(job.value.id);
    const blockingReason = precheck?.blockReasons.find((reason) => reason !== 'resume_incomplete');
    if (blockingReason) {
      showApplicationBlockedModal(blockingReason);
      return;
    }

    const created = await createApplication(job.value.id);
    if (!created) {
      uni.showToast({ title: '投递失败，请稍后重试', icon: 'none' });
      return;
    }

    uni.showToast({ title: '投递成功', icon: 'success', duration: 1500 });
    setTimeout(() => {
      uni.switchTab({ url: '/pages/records/index' });
    }, 1500);
  } finally {
    openingCheck.value = false;
  }
}

function showApplicationBlockedModal(reason: 'job_not_found' | 'job_not_published' | 'duplicate_application' | 'realname_required' | 'disability_certification_required') {
  if (reason === 'disability_certification_required') {
    uni.showModal({
      title: '请先完成残障认证',
      content: '完成后即可继续投递。',
      cancelText: '取消投递',
      confirmText: '去认证',
      success: ({ confirm }) => {
        if (confirm) navigateToMiniappPage('/pages/certification/disability');
      }
    });
    return;
  }

  if (reason === 'realname_required') {
    uni.showModal({ title: '请先完成实名认证', content: '完成后即可继续投递。', showCancel: false, confirmText: '知道了' });
    return;
  }

  if (reason === 'duplicate_application') {
    uni.showModal({
      title: '你已投递该职位',
      content: '可前往投递记录查看进度。',
      cancelText: '取消投递',
      confirmText: '查看投递记录',
      success: ({ confirm }) => {
        if (confirm) uni.switchTab({ url: '/pages/records/index' });
      }
    });
    return;
  }

  uni.showModal({
    title: '该职位暂不可投递',
    content: reason === 'job_not_found' ? '职位不存在或已被删除。' : '职位已下线。',
    cancelText: '取消投递',
    confirmText: '返回职位列表',
    success: ({ confirm }) => {
      if (confirm) uni.switchTab({ url: '/pages/jobs/index' });
    }
  });
}

function goJobs() {
  uni.switchTab({ url: '/pages/jobs/index' });
}

function openCompanyDetail() {
  if (!job.value?.companyId || job.value.companyId === 'company-id-pending') return;
  navigateToMiniappPage(`/pages/company/detail?companyId=${encodeURIComponent(job.value.companyId)}&companyName=${encodeURIComponent(job.value.companyName)}&companyLogoUrl=${encodeURIComponent(job.value.companyLogoUrl ?? '')}&companyScale=${encodeURIComponent(job.value.companyScale)}&companyIndustry=${encodeURIComponent(job.value.companyIndustry)}`);
}

function openAddressManagement() {
  navigateToMiniappPage('/pages/profile/address');
}

function handleAddressUpdated() {
  nearbyAddressState.value = getNearbyJobDependencyState();
  void refreshJobDetail();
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
        </view>
        <text class="job-detail__salary">{{ jobDetail.salaryRange }}</text>
        <view class="job-detail__meta-row" role="list" aria-label="职位基本信息">
          <view v-for="item in jobMetaItems" :key="item.kind" class="job-detail__meta-item" role="listitem" :aria-label="`${item.label}：${item.value}`">
            <view class="job-detail__meta-icon" :class="`is-${item.kind}`" aria-hidden="true" />
            <text>{{ item.value }}</text>
          </view>
        </view>
      </view>

      <view class="job-detail__section ny-card" role="region" aria-label="职位详情">
        <text class="ny-section-title">职位详情</text>
        <text class="job-detail__body">{{ jobDetail.detail }}</text>
      </view>

      <view v-if="employeeBenefitTags.length" class="job-detail__section ny-card" role="region" aria-label="员工福利">
        <text class="ny-section-title">员工福利</text>
        <view class="job-detail__tags">
          <text v-for="tag in employeeBenefitTags" :key="tag" class="job-detail__tag">{{ tag }}</text>
        </view>
      </view>

      <view class="job-detail__section ny-card" role="region" aria-label="公司与工作地址">
        <view class="job-detail__company-header" role="button" tabindex="0" aria-label="查看公司详情" @tap="openCompanyDetail">
          <view class="job-detail__company-header-row">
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
              </view>
            </view>
            <text class="job-detail__company-chevron" aria-hidden="true">›</text>
          </view>
          <text v-if="companyMetaText" class="job-detail__meta">{{ companyMetaText }}</text>
        </view>
        <view class="job-detail__map" role="img" :aria-label="`工作地点示意图：${jobDetail.workAddress}`">
          <image class="job-detail__map-image" :src="jobLocationStaticMap" mode="aspectFill" />
          <text class="job-detail__map-address">{{ jobDetail.workAddress }}</text>
        </view>
        <view class="job-detail__address-row">
          <text class="job-detail__body">{{ residenceDistanceText }}</text>
          <button class="job-detail__address-action" aria-label="前往住址管理" @tap="openAddressManagement">去修改</button>
        </view>
      </view>

      <BottomActionBar
        aria-label="职位详情操作"
        :primary-disabled="openingCheck"
        :primary-text="primaryActionText"
        @primary="goCheck"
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
.job-detail__section {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  padding: 32rpx;
}

.job-detail__hero { gap: 12rpx; }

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
  color: var(--ny-color-primary);
  font-size: var(--ny-font-body-size);
  font-weight: 900;
  line-height: var(--ny-font-body-line);
}

.job-detail__meta,
.job-detail__body {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-secondary-size);
  line-height: var(--ny-font-secondary-line);
}

.job-detail__meta-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 20rpx;
}

.job-detail__meta-item {
  display: flex;
  align-items: center;
  gap: 8rpx;
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.job-detail__meta-icon {
  position: relative;
  box-sizing: border-box;
  width: 24rpx;
  height: 24rpx;
  flex: none;
  color: #9CA3AA;
}

.job-detail__meta-icon.is-location {
  width: 18rpx;
  height: 18rpx;
  border: 4rpx solid currentColor;
  border-radius: 50% 50% 50% 0;
  transform: rotate(-45deg);
}

.job-detail__meta-icon.is-location::after {
  position: absolute;
  top: 3rpx;
  left: 3rpx;
  width: 4rpx;
  height: 4rpx;
  border-radius: 50%;
  background: var(--ny-color-card-bg);
  content: '';
}

.job-detail__meta-icon.is-experience {
  height: 16rpx;
  margin-top: 6rpx;
  border: 3rpx solid currentColor;
  border-radius: 3rpx;
}

.job-detail__meta-icon.is-experience::before {
  position: absolute;
  top: -8rpx;
  left: 5rpx;
  width: 8rpx;
  height: 5rpx;
  border: 3rpx solid currentColor;
  border-bottom: 0;
  border-radius: 3rpx 3rpx 0 0;
  content: '';
}

.job-detail__meta-icon.is-education {
  width: 18rpx;
  height: 18rpx;
  background: currentColor;
  border-radius: 2rpx;
  transform: rotate(45deg);
}

.job-detail__meta-icon.is-education::after {
  position: absolute;
  right: -5rpx;
  bottom: -5rpx;
  width: 3rpx;
  height: 10rpx;
  background: currentColor;
  content: '';
  transform: rotate(-45deg);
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
  min-width: 0;
  flex: 1;
  align-items: center;
  gap: 20rpx;
}

.job-detail__company-header {
  display: flex;
  width: 100%;
  flex-direction: column;
  gap: 12rpx;
}

.job-detail__company-header-row {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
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

.job-detail__company-chevron {
  flex: none;
  color: var(--ny-color-text-muted);
  font-size: 40rpx;
  line-height: 1;
}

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
  white-space: nowrap;
}

.job-detail__address-row {
  display: flex;
  min-width: 0;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
}

.job-detail__address-row .job-detail__body {
  min-width: 0;
  flex: 1;
}

.job-detail__address-action {
  flex: none;
  border: 0;
  background: transparent;
  color: var(--ny-color-primary);
  font-size: var(--ny-font-secondary-size);
  line-height: var(--ny-font-secondary-line);
  margin: 0;
  padding: 0;
}

.job-detail__address-action::after { border: 0; }

.ny-large-text.job-detail {
  gap: 32rpx;
  padding: 24rpx 32rpx 248rpx;
}

.ny-large-text.job-detail .job-detail__hero,
.ny-large-text.job-detail .job-detail__section,
.ny-large-text.job-detail :deep(.runtime-state) {
  gap: 28rpx;
  border-radius: 40rpx;
  padding: 40rpx 32rpx;
}

.ny-large-text.job-detail .job-detail__hero { gap: 20rpx; }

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

.ny-large-text.job-detail .job-detail__address-action {
  font-size: 36rpx;
  line-height: 56rpx;
}

.ny-large-text.job-detail .job-detail__meta-item {
  font-size: 34rpx;
  line-height: 52rpx;
}

.ny-large-text.job-detail .job-detail__tag {
  border-radius: 20rpx;
  padding: 6rpx 18rpx;
}

.ny-large-text.job-detail .job-detail__company-name {
  font-size: 40rpx;
  line-height: 56rpx;
}

.ny-large-text.job-detail .job-detail__company-chevron {
  font-size: 52rpx;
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
