<script setup lang="ts">
import { computed, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import BottomActionBar from '@/components/BottomActionBar.vue';
import StatusBadge from '@/components/StatusBadge.vue';
import { createApplication, getApplicationCheckData, loadApplicationCheckData, precheckApplication } from '@/adapters/application-adapter';
import { runMockNavigation } from '@/adapters/mp-navigation';
import { useLargeText } from '@/composables/useLargeText';
import type { ApplicationCheckItem, ApplicationCreateViewModel, ApplicationPrecheckViewModel } from '@/types/models';

const data = ref(getApplicationCheckData());
const precheck = ref<ApplicationPrecheckViewModel | undefined>();
const created = ref<ApplicationCreateViewModel | undefined>();
const loading = ref(true);
const submitting = ref(false);
const jobId = ref('');
const { largeTextEnabled } = useLargeText();
const missingItems = computed(() => precheck.value?.resumeCompletion.missingItems ?? data.value.resumeMissingFields);
const blockMessages = computed(() => precheck.value?.blockMessages ?? []);
const resumeIncomplete = computed(() => precheck.value?.blockReasons.includes('resume_incomplete') ?? false);
const certificationRequired = computed(() => (
  precheck.value?.blockReasons.includes('realname_required')
  || precheck.value?.blockReasons.includes('disability_certification_required')
) ?? false);
const canApply = computed(() => Boolean(precheck.value?.canApply));
const visibleBlockMessages = computed(() => {
  if (loading.value || canApply.value) {
    return [];
  }

  return blockMessages.value.length ? blockMessages.value : ['投递校验暂不可用'];
});
const certificationHint = computed(() => {
  if (!certificationRequired.value) {
    return '';
  }

  if (precheck.value?.blockReasons.includes('realname_required')) {
    return '请先补充实名信息和残疾人认证资料，再继续投递。';
  }

  return '请先补充残疾人认证资料，再继续投递。';
});
const primaryActionText = computed(() => {
  if (created.value) {
    return '查看投递详情';
  }

  if (resumeIncomplete.value) {
    return '去完善简历';
  }

  if (certificationRequired.value) {
    return '去认证';
  }

  if (precheck.value?.existingApplicationId) {
    return '查看已投递记录';
  }

  return submitting.value ? '投递中' : '确认投递';
});
const primaryActionDisabled = computed(() => (
  !created.value
  && !resumeIncomplete.value
  && !certificationRequired.value
  && !precheck.value?.existingApplicationId
  && (loading.value || submitting.value || !canApply.value)
));

onLoad(async (query) => {
  jobId.value = typeof query?.jobId === 'string' ? query.jobId : '';
  loading.value = true;
  data.value = await loadApplicationCheckData(jobId.value);
  precheck.value = jobId.value ? await precheckApplication(jobId.value) : undefined;
  loading.value = false;
});

async function submitApplication() {
  if (!jobId.value || submitting.value || !canApply.value) {
    return;
  }

  submitting.value = true;
  try {
    created.value = await createApplication(jobId.value);
  } finally {
    submitting.value = false;
  }

  if (created.value) {
    uni.showToast({ title: '投递成功', icon: 'none' });
  }
}

function openRecords() {
  uni.switchTab({ url: '/pages/records/index' });
}

function openCreatedApplicationDetail() {
  const applicationId = created.value?.applicationId;
  if (!applicationId) {
    openRecords();
    return;
  }

  uni.navigateTo({ url: `/pages/applications/detail?id=${applicationId}` });
}

function openResume() {
  uni.navigateTo({ url: '/pages/resume/index' });
}

function openCertification() {
  uni.navigateTo({ url: '/pages/certification/disability' });
}

function openExistingApplication() {
  const applicationId = precheck.value?.existingApplicationId ?? data.value.fallbackApplicationId;
  uni.navigateTo({ url: `/pages/applications/detail?id=${applicationId}` });
}

function handleCheckItemAction(item: ApplicationCheckItem) {
  if (['basic', 'expectation', 'education', 'work', 'attachment'].includes(item.id)) {
    const action = item.id === 'education' || item.id === 'work'
      ? (item.complete ? 'edit' : 'add')
      : 'edit';
    uni.navigateTo({ url: `/pages/resume/edit?section=${item.id}&action=${action}&returnTo=application-check&jobId=${encodeURIComponent(jobId.value)}` });
    return;
  }
  runMockNavigation(item.mockAction);
}

function handlePrimaryAction() {
  if (created.value) {
    openCreatedApplicationDetail();
    return;
  }

  if (resumeIncomplete.value) {
    openResume();
    return;
  }

  if (certificationRequired.value) {
    openCertification();
    return;
  }

  if (precheck.value?.existingApplicationId) {
    openExistingApplication();
    return;
  }

  void submitApplication();
}
</script>

<template>
  <view class="ny-page application-check" :class="{ 'ny-large-text': largeTextEnabled }">
  <view class="application-check__summary ny-card">
    <text class="application-check__eyebrow">投递前置校验</text>
      <text v-if="created" class="application-check__title">投递已完成</text>
      <text v-else-if="loading" class="application-check__title">正在校验投递条件</text>
      <text v-else-if="canApply" class="application-check__title">资料已满足投递要求</text>
      <text v-else class="application-check__title">暂时不能投递</text>
      <text class="application-check__desc">{{ data.job.title }} · {{ data.job.companyName }} · {{ data.job.salaryRange }}</text>
    </view>

      <view v-if="created" class="application-check__list ny-card">
        <text class="ny-section-title">投递结果</text>
        <view class="application-check__result">
          <text class="application-check__result-title">{{ created.statusText }}</text>
          <text class="application-check__desc">{{ created.jobTitle }} · {{ created.companyName }}</text>
          <text class="application-check__desc">简历快照完整度 {{ created.resumeSnapshotCompletion.score }}%</text>
        </view>
      </view>

    <template v-else>
      <view class="application-check__list ny-card">
        <text class="ny-section-title">校验结果</text>
        <view v-if="loading" class="application-check__missing">
          <text>正在读取投递前置结果</text>
        </view>
        <view v-else-if="canApply" class="application-check__item">
          <view class="application-check__item-copy">
            <text class="application-check__item-title">当前可投递</text>
            <text class="application-check__item-status">简历完整度 {{ precheck?.resumeCompletion.score ?? 0 }}%</text>
          </view>
          <StatusBadge text="可投递" tone="success" />
        </view>
        <view v-else class="application-check__missing-list">
          <text v-for="reason in visibleBlockMessages" :key="reason" class="application-check__missing">原因：{{ reason }}</text>
          <text v-if="certificationHint" class="application-check__hint">{{ certificationHint }}</text>
        </view>
      </view>

      <view class="application-check__list ny-card">
        <text class="ny-section-title">简历完整度</text>
        <view class="application-check__progress">
          <view class="application-check__progress-fill" :style="{ width: `${precheck?.resumeCompletion.score ?? 0}%` }" />
        </view>
        <text class="application-check__hint">完整度和缺失项以平台同步结果为准。</text>
        <view v-if="missingItems.length" class="application-check__missing-list">
          <text v-for="field in missingItems" :key="field" class="application-check__missing">需补齐：{{ field }}</text>
        </view>
      </view>

      <view class="application-check__list ny-card">
        <text class="ny-section-title">资料准备</text>
        <view v-for="item in data.items" :key="item.id" class="application-check__item">
          <view class="application-check__item-copy">
            <text class="application-check__item-title">{{ item.title }}</text>
            <text class="application-check__item-status">{{ item.statusText }}</text>
          </view>
          <button class="ny-plain-button application-check__item-action" @tap="handleCheckItemAction(item)">
            {{ item.actionText }}
          </button>
        </view>
      </view>
    </template>

    <BottomActionBar
      aria-label="投递确认操作"
      layout="stacked"
      :primary-disabled="primaryActionDisabled"
      :primary-text="primaryActionText"
      secondary-text="查看投递记录"
      @primary="handlePrimaryAction"
      @secondary="openRecords"
    />
  </view>
</template>

<style scoped lang="scss">
.application-check {
  display: flex;
  flex-direction: column;
  gap: var(--ny-space-3);
  padding: 20rpx var(--ny-page-padding-x) calc(252rpx + env(safe-area-inset-bottom));
}

.application-check__summary,
.application-check__list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  padding: 32rpx;
}

.application-check__eyebrow {
  color: var(--ny-color-primary);
  font-size: var(--ny-font-assist-size);
  font-weight: 800;
  line-height: var(--ny-font-assist-line);
}

.application-check__title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-title-size);
  font-weight: 900;
  line-height: var(--ny-font-title-line);
}

.application-check__desc,
.application-check__hint,
.application-check__item-status,
.application-check__missing,
.application-check__result-title {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.application-check__result-title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-body-size);
  font-weight: 800;
}

.application-check__result,
.application-check__missing-list {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.application-check__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
  border-bottom: 1rpx solid var(--ny-color-border);
  padding-bottom: 20rpx;
}

.application-check__item:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}

.application-check__item-copy {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 6rpx;
}

.application-check__item-action {
  display: flex;
  min-width: 128rpx;
  min-height: 72rpx;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  color: var(--ny-color-primary);
  font-size: var(--ny-font-assist-size);
  font-weight: 800;
  line-height: var(--ny-font-assist-line);
  padding: 8rpx 20rpx;
  text-align: center;
  white-space: normal;
}

.application-check__item-title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-body-size);
  font-weight: 800;
  line-height: var(--ny-font-body-line);
}

.application-check__item-status,
.application-check__item-title {
  overflow-wrap: anywhere;
  word-break: break-word;
}

.application-check__progress {
  overflow: hidden;
  height: 18rpx;
  border-radius: var(--ny-radius-pill);
  background: var(--ny-color-filter-bg);
}

.application-check__progress-fill {
  height: 100%;
  border-radius: var(--ny-radius-pill);
  background: var(--ny-color-primary);
}

.ny-large-text.application-check {
  gap: 32rpx;
  padding: 24rpx 32rpx calc(280rpx + env(safe-area-inset-bottom));
}

.ny-large-text.application-check .application-check__summary,
.ny-large-text.application-check .application-check__list {
  gap: 28rpx;
  border-radius: 40rpx;
  padding: 40rpx 32rpx;
}

.ny-large-text.application-check .application-check__summary {
  min-height: 216rpx;
}

.ny-large-text.application-check .application-check__title {
  font-size: 48rpx;
  line-height: 64rpx;
}

.ny-large-text.application-check .application-check__item {
  align-items: center;
  flex-direction: row;
  gap: 24rpx;
  min-height: 136rpx;
  padding-bottom: 28rpx;
}

.ny-large-text.application-check .application-check__item-title {
  font-size: 44rpx;
  line-height: 60rpx;
}

.ny-large-text.application-check .application-check__item-action {
  min-height: 84rpx;
  font-size: 30rpx;
  line-height: 46rpx;
}

</style>
