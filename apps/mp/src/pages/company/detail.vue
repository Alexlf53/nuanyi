<script setup lang="ts">
import { computed, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import RuntimeState from '@/components/RuntimeState.vue';
import { useLargeText } from '@/composables/useLargeText';
import { loadCompanyDetail, type CompanyDetailViewModel } from '@/adapters/company-detail-adapter';
import type { RuntimeStateCopy } from '@/types/models';

const { largeTextEnabled } = useLargeText();
const companyId = ref('');
const companyName = ref('公司资料');
const detail = ref<CompanyDetailViewModel>();
const loading = ref(true);
const runtimeCopy = ref<RuntimeStateCopy>();
const failedImages = ref<string[]>([]);
const staticMapImageLoading = ref(false);
const staticMapImageFailed = ref(false);

const loadingCopy: RuntimeStateCopy = { state: 'loading', title: '正在加载公司资料', description: '正在读取公开公司资料，请稍候。' };
const contentSections = computed(() => detail.value ? [
  { title: '工作时间', items: detail.value.workSchedule, empty: '公司暂未公开工作时间。' },
  { title: '福利待遇', items: detail.value.benefits, empty: '公司暂未公开福利待遇。' },
  { title: '公司介绍', items: detail.value.introduction, empty: '公司暂未公开公司介绍。' },
  { title: '人才发展', items: detail.value.talentDevelopment, empty: '公司暂未公开人才发展信息。' },
] : []);

onLoad((query) => {
  companyId.value = typeof query?.companyId === 'string' ? query.companyId : '';
  companyName.value = typeof query?.companyName === 'string' && query.companyName.trim() ? query.companyName : '公司资料';
  void refresh();
});

async function refresh() {
  loading.value = true;
  runtimeCopy.value = undefined;
  detail.value = undefined;
  failedImages.value = [];
  staticMapImageLoading.value = false;
  staticMapImageFailed.value = false;
  try {
    detail.value = await loadCompanyDetail(companyId.value);
    staticMapImageLoading.value = detail.value.staticMap.status === 'ready';
  } catch (error) {
    runtimeCopy.value = {
      state: 'error',
      title: '公司资料暂不可用',
      description: error instanceof Error && error.message ? error.message : '公司不存在或公开资料暂时无法读取。',
      actionText: '重试',
    };
  } finally {
    loading.value = false;
  }
}

function markStaticMapLoaded() {
  staticMapImageLoading.value = false;
}

function markStaticMapFailed() {
  staticMapImageLoading.value = false;
  staticMapImageFailed.value = true;
}

function markImageFailed(albumItemId: string) {
  if (!failedImages.value.includes(albumItemId)) failedImages.value.push(albumItemId);
}

function goBack() {
  uni.navigateBack();
}
</script>

<template>
  <view class="ny-page company-detail-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <RuntimeState v-if="loading" :copy="loadingCopy" />
    <RuntimeState v-else-if="runtimeCopy" :copy="runtimeCopy" @action="refresh" />
    <template v-else-if="detail">
      <view class="company-detail-page__hero ny-card">
        <text class="company-detail-page__title">{{ companyName }}</text>
        <text class="company-detail-page__meta">公开公司资料</text>
      </view>
      <view v-for="section in contentSections" :key="section.title" class="company-detail-page__section ny-card" role="region" :aria-label="section.title">
        <text class="ny-section-title">{{ section.title }}</text>
        <text v-if="!section.items.length" class="company-detail-page__empty">{{ section.empty }}</text>
        <text v-for="item in section.items" v-else :key="item" class="company-detail-page__body">{{ item }}</text>
      </view>
      <view class="company-detail-page__section ny-card" role="region" aria-label="公司相册">
        <text class="ny-section-title">公司相册</text>
        <text v-if="!detail.albumItems.length" class="company-detail-page__empty">公司暂未公开相册。</text>
        <view v-else class="company-detail-page__album">
          <view v-for="item in detail.albumItems" :key="item.albumItemId" class="company-detail-page__album-item">
            <image v-if="!failedImages.includes(item.albumItemId)" class="company-detail-page__image" :src="item.imageUrl" mode="aspectFill" :alt="`${companyName}相册图片`" @error="markImageFailed(item.albumItemId)" />
            <text v-else class="company-detail-page__image-error">图片加载失败</text>
          </view>
        </view>
      </view>
      <view class="company-detail-page__section ny-card" role="region" aria-label="公司位置图">
        <text class="ny-section-title">公司位置</text>
        <text v-if="!detail.addressDetail" class="company-detail-page__empty">公司暂未公开详细地址。</text>
        <view v-if="detail.staticMap.status === 'ready'" class="company-detail-page__map">
          <text v-if="staticMapImageLoading" class="company-detail-page__map-state" role="status">正在加载公司位置图</text>
          <image
            v-if="!staticMapImageFailed"
            class="company-detail-page__map-image"
            :src="detail.staticMap.imageUrl"
            mode="aspectFill"
            :alt="`${companyName}公司位置图`"
            @load="markStaticMapLoaded"
            @error="markStaticMapFailed"
          />
          <text v-if="staticMapImageFailed" class="company-detail-page__map-state is-error" role="alert">公司位置图加载失败，请稍后重试。</text>
          <text v-if="!staticMapImageFailed && detail.addressDetail" class="company-detail-page__map-address">{{ detail.addressDetail }}</text>
        </view>
        <text v-else class="company-detail-page__empty">公司暂未公开可用位置图。</text>
      </view>
      <button class="ny-plain-button company-detail-page__back" aria-label="返回职位详情" @tap="goBack">返回职位详情</button>
    </template>
  </view>
</template>

<style scoped lang="scss">
.company-detail-page { display: flex; flex-direction: column; gap: var(--ny-space-3); padding: 20rpx var(--ny-page-padding-x) 80rpx; }
.company-detail-page__hero, .company-detail-page__section { display: flex; flex-direction: column; gap: 20rpx; padding: 32rpx; }
.company-detail-page__title { color: var(--ny-color-title); font-size: var(--ny-font-title-size); font-weight: 900; line-height: var(--ny-font-title-line); }
.company-detail-page__meta, .company-detail-page__body, .company-detail-page__empty { color: var(--ny-color-text-secondary); font-size: var(--ny-font-secondary-size); line-height: var(--ny-font-secondary-line); white-space: pre-wrap; }
.company-detail-page__empty, .company-detail-page__image-error { color: var(--ny-color-text-muted); }
.company-detail-page__album { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16rpx; }
.company-detail-page__album-item { display: flex; min-height: 220rpx; align-items: center; justify-content: center; overflow: hidden; border-radius: var(--ny-radius-control); background: var(--ny-color-filter-bg); }
.company-detail-page__image { width: 100%; height: 220rpx; }
.company-detail-page__map { position: relative; display: flex; min-height: 260rpx; align-items: center; justify-content: center; overflow: hidden; border-radius: var(--ny-radius-control); background: var(--ny-color-filter-bg); }
.company-detail-page__map-image { width: 100%; height: 260rpx; }
.company-detail-page__map-state { color: var(--ny-color-text-muted); font-size: var(--ny-font-secondary-size); line-height: var(--ny-font-secondary-line); }
.company-detail-page__map-state.is-error { color: var(--ny-color-danger); }
.company-detail-page__map-address { position: absolute; top: 24rpx; left: 50%; max-width: 80%; padding: 8rpx 16rpx; transform: translateX(-50%); color: var(--ny-color-title); font-size: var(--ny-font-secondary-size); line-height: var(--ny-font-secondary-line); background: var(--ny-color-surface); border-radius: var(--ny-radius-control); text-align: center; overflow-wrap: anywhere; }
.company-detail-page__back { align-self: flex-start; }
.ny-large-text.company-detail-page { gap: 32rpx; }
.ny-large-text.company-detail-page .company-detail-page__hero, .ny-large-text.company-detail-page .company-detail-page__section { gap: 28rpx; padding: 40rpx 32rpx; }
.ny-large-text.company-detail-page .company-detail-page__body, .ny-large-text.company-detail-page .company-detail-page__empty { font-size: 40rpx; line-height: 64rpx; }
.ny-large-text.company-detail-page .company-detail-page__map-address, .ny-large-text.company-detail-page .company-detail-page__map-state { font-size: 36rpx; line-height: 56rpx; }
</style>
