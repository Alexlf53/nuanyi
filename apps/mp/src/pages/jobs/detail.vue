<script setup lang="ts">
import { computed, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import StatusBadge from '@/components/StatusBadge.vue';
import { getJobDetail, loadJobDetail } from '@/adapters/job-adapter';
import { useLargeText } from '@/composables/useLargeText';
import type { JobSummary } from '@/types/models';

const job = ref<JobSummary | undefined>(getJobDetail());
const loading = ref(true);
const logoText = computed(() => job.value?.companyName.slice(0, 4) ?? '');
const { largeTextEnabled } = useLargeText();

onLoad(async (query) => {
  loading.value = true;
  job.value = await loadJobDetail(query?.id);
  loading.value = false;
});

function goCheck() {
  if (!job.value) {
    uni.switchTab({ url: '/pages/jobs/index' });
    return;
  }

  uni.navigateTo({ url: `/pages/applications/check?jobId=${job.value.id}` });
}

function goJobs() {
  uni.switchTab({ url: '/pages/jobs/index' });
}
</script>

<template>
  <view class="ny-page job-detail" :class="{ 'ny-large-text': largeTextEnabled }">
    <view v-if="loading" class="job-detail__empty ny-card">
      <text class="job-detail__empty-title">正在加载职位</text>
      <text class="job-detail__empty-desc">正在请求职位 API，请稍候。</text>
    </view>

    <view v-else-if="!job" class="job-detail__empty ny-card">
      <text class="job-detail__empty-title">职位信息暂不可用</text>
      <text class="job-detail__empty-desc">该职位可能未发布、已下线，或当前网络无法访问职位 API。</text>
      <button class="ny-primary-button" @tap="goJobs">返回职位首页</button>
    </view>

    <template v-else>
      <view class="job-detail__hero ny-card">
        <view class="job-detail__headline">
          <text class="job-detail__title">{{ job.title }}</text>
          <text class="job-detail__salary">{{ job.salaryRange }}</text>
        </view>
        <text class="job-detail__meta">{{ job.companyName }} · {{ job.workDistrict }} · {{ job.experienceRequirement }} · {{ job.educationRequirement }}</text>
        <StatusBadge :text="job.statusText" tone="success" />
      </view>

      <view class="job-detail__section ny-card">
        <text class="ny-section-title">岗位信息</text>
        <view class="job-detail__facts">
          <text>招聘人数：{{ job.headcount }} 人</text>
          <text>经验要求：{{ job.experienceRequirement }}</text>
          <text>学历要求：{{ job.educationRequirement }}</text>
        </view>
        <text class="job-detail__body">{{ job.detail }}</text>
      </view>

      <view class="job-detail__section ny-card">
        <text class="ny-section-title">无障碍适配</text>
        <view class="job-detail__tags">
          <text v-for="tag in job.accessibilityTags" :key="tag" class="job-detail__tag">{{ tag }}</text>
        </view>
        <text class="job-detail__body">状态均以文字展示，投递前会一次性提示需要补齐的资料。</text>
      </view>

      <view class="job-detail__section ny-card">
        <text class="ny-section-title">工作信息</text>
        <view class="job-detail__facts">
          <text>工作时间：{{ job.workTime }}</text>
          <text>福利待遇：{{ job.benefits.join('、') }}</text>
        </view>
      </view>

      <view class="job-detail__section ny-card">
        <text class="ny-section-title">公司信息</text>
        <view class="job-detail__company">
          <view class="job-detail__logo" :aria-label="`${job.companyName} logo`">{{ logoText }}</view>
          <view class="job-detail__company-copy">
            <text class="job-detail__company-name">{{ job.companyName }}</text>
            <text class="job-detail__meta">{{ job.companyCertified ? '已认证' : '未展示认证' }} · {{ job.companyScale }} · {{ job.companyIndustry }}</text>
          </view>
        </view>
      </view>

      <view class="job-detail__section ny-card">
        <text class="ny-section-title">工作地址</text>
        <text class="job-detail__body">{{ job.workAddress }} · 距离约 {{ job.distanceText }}</text>
        <button class="job-detail__map ny-plain-button">查看地图</button>
      </view>

      <view class="job-detail__footer">
        <button class="ny-primary-button" @tap="goCheck">立即投递</button>
      </view>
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
.job-detail__empty {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  padding: 32rpx;
}

.job-detail__empty {
  gap: 24rpx;
  margin-top: 20rpx;
}

.job-detail__empty-title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-title-size);
  font-weight: 900;
  line-height: var(--ny-font-title-line);
}

.job-detail__empty-desc {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-secondary-size);
  line-height: var(--ny-font-secondary-line);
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
.job-detail__facts {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-secondary-size);
  line-height: var(--ny-font-secondary-line);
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

.job-detail__logo {
  display: flex;
  width: 88rpx;
  height: 88rpx;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: var(--ny-radius-control);
  background: var(--ny-color-primary-light);
  color: var(--ny-color-primary);
  font-size: 24rpx;
  font-weight: 800;
  text-align: center;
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

.job-detail__map {
  margin-top: 4rpx;
}

.job-detail__footer {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  padding: 20rpx 32rpx calc(20rpx + env(safe-area-inset-bottom));
  border-top: 1rpx solid var(--ny-color-border);
  background: var(--ny-color-card-bg);
}

.ny-large-text.job-detail {
  gap: 32rpx;
  padding: 24rpx 32rpx 248rpx;
}

.ny-large-text.job-detail .job-detail__hero,
.ny-large-text.job-detail .job-detail__section,
.ny-large-text.job-detail .job-detail__empty {
  gap: 28rpx;
  border-radius: 40rpx;
  padding: 40rpx 32rpx;
}

.ny-large-text.job-detail .job-detail__headline {
  flex-direction: row;
  gap: 20rpx;
}

.ny-large-text.job-detail .job-detail__title {
  min-width: 0;
  flex: 1;
  font-size: 54rpx;
  line-height: 70rpx;
}

.ny-large-text.job-detail .job-detail__salary {
  width: 184rpx;
  flex: 0 0 184rpx;
  font-size: 48rpx;
  line-height: 60rpx;
  text-align: right;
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

.ny-large-text.job-detail .job-detail__footer {
  padding: 20rpx 32rpx calc(20rpx + env(safe-area-inset-bottom));
}
</style>
