<script setup lang="ts">
import { computed, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import EntityAvatar from '@/components/EntityAvatar.vue';
import RuntimeState from '@/components/RuntimeState.vue';
import { useLargeText } from '@/composables/useLargeText';
import { loadCompanyDetail, type CompanyDetailViewModel } from '@/adapters/company-detail-adapter';
import type { RuntimeStateCopy } from '@/types/models';

const { largeTextEnabled } = useLargeText();
const companyId = ref('');
const companyName = ref('公司资料');
const companyLogoUrl = ref('');
const companyScale = ref('');
const companyIndustry = ref('');
const detail = ref<CompanyDetailViewModel>();
const loading = ref(true);
const runtimeCopy = ref<RuntimeStateCopy>();
const failedImages = ref<string[]>([]);
const staticMapImageLoading = ref(false);
const staticMapImageFailed = ref(false);

const loadingCopy: RuntimeStateCopy = { state: 'loading', title: '正在加载公司资料', description: '正在读取公开公司资料，请稍候。' };
const companyMeta = computed(() => [companyScale.value, companyIndustry.value]
  .filter((value) => value && !value.endsWith('待同步'))
  .join(' · '));
const visibleAlbumItems = computed(() => detail.value?.albumItems
  .filter((item) => !failedImages.value.includes(item.albumItemId)) ?? []);
const introduction = computed(() => detail.value?.introduction ?? []);

onLoad((query) => {
  companyId.value = typeof query?.companyId === 'string' ? query.companyId : '';
  companyName.value = readRouteText(query?.companyName) || '公司资料';
  companyLogoUrl.value = readRouteText(query?.companyLogoUrl);
  companyScale.value = readRouteText(query?.companyScale);
  companyIndustry.value = readRouteText(query?.companyIndustry);
  void refresh();
});

function readRouteText(value: unknown): string {
  return typeof value === 'string' ? decodeURIComponent(value) : '';
}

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

function previewAlbumImage(current: string) {
  uni.previewImage({
    current,
    urls: visibleAlbumItems.value.map((item) => item.imageUrl),
  });
}
</script>

<template>
  <view class="company-detail-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <RuntimeState v-if="loading" :copy="loadingCopy" />
    <RuntimeState v-else-if="runtimeCopy" :copy="runtimeCopy" @action="refresh" />
    <template v-else-if="detail">
      <view class="company-detail-page__hero ny-card">
        <view class="company-detail-page__hero-header">
          <EntityAvatar :image-url="companyLogoUrl" kind="company" :name="companyName" shape="rounded" size="large" />
          <view class="company-detail-page__identity">
            <text class="company-detail-page__title">{{ companyName }}</text>
            <text v-if="companyMeta" class="company-detail-page__meta">{{ companyMeta }}</text>
          </view>
        </view>
        <view v-if="detail.workSchedule.length" class="company-detail-page__quick-info" role="region" aria-label="公司工作信息">
          <view v-if="detail.workSchedule.length" class="company-detail-page__schedule">
            <text v-for="item in detail.workSchedule" :key="item" class="company-detail-page__body">{{ item }}</text>
          </view>
        </view>
      </view>

      <view class="company-detail-page__section ny-card" role="region" aria-label="公司地址">
        <text class="company-detail-page__section-title">公司地址</text>
        <text v-if="detail.addressDetail" class="company-detail-page__body">{{ detail.addressDetail }}</text>
        <text v-else class="company-detail-page__empty">公司暂未公开详细地址。</text>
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
        </view>
      </view>

      <view class="company-detail-page__section ny-card" role="region" aria-label="公司介绍">
        <text class="company-detail-page__section-title">公司介绍</text>
        <text v-if="!introduction.length" class="company-detail-page__empty">公司暂未公开公司介绍。</text>
        <text v-for="item in introduction" v-else :key="item" class="company-detail-page__body">{{ item }}</text>
      </view>

      <view v-if="detail.benefits.length" class="company-detail-page__section ny-card" role="region" aria-label="福利待遇">
        <text class="company-detail-page__section-title">福利待遇</text>
        <view class="company-detail-page__tags">
          <text v-for="item in detail.benefits" :key="item" class="company-detail-page__tag">{{ item }}</text>
        </view>
      </view>

      <view v-if="detail.talentDevelopment.length" class="company-detail-page__section ny-card" role="region" aria-label="人才发展">
        <text class="company-detail-page__section-title">人才发展</text>
        <view class="company-detail-page__tags">
          <text v-for="item in detail.talentDevelopment" :key="item" class="company-detail-page__tag">{{ item }}</text>
        </view>
      </view>

      <view class="company-detail-page__section ny-card" role="region" aria-label="公司相册">
        <text class="company-detail-page__section-title">公司相册</text>
        <text v-if="!detail.albumItems.length" class="company-detail-page__empty">公司暂未公开相册。</text>
        <scroll-view v-else class="company-detail-page__album" scroll-x enhanced show-scrollbar="false">
          <image
            v-for="item in visibleAlbumItems"
            :key="item.albumItemId"
            class="company-detail-page__image"
            :src="item.imageUrl"
            mode="aspectFill"
            :alt="`${companyName}相册图片`"
            @click="previewAlbumImage(item.imageUrl)"
            @error="markImageFailed(item.albumItemId)"
          />
        </scroll-view>
      </view>
    </template>
  </view>
</template>

<style scoped lang="scss">
.company-detail-page {
  display: flex;
  min-height: 100vh;
  flex-direction: column;
  gap: var(--ny-space-3);
  background: var(--ny-color-page-bg);
  padding: 20rpx var(--ny-page-padding-x) calc(80rpx + env(safe-area-inset-bottom));
}

.company-detail-page__hero {
  display: flex;
  flex-direction: column;
  gap: 28rpx;
  padding: 32rpx;
}

.company-detail-page__hero-header {
  display: flex;
  align-items: center;
  gap: 24rpx;
}

.company-detail-page__identity {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 12rpx;
}

.company-detail-page__title,
.company-detail-page__section-title {
  color: var(--ny-color-title);
  font-weight: 900;
}

.company-detail-page__title {
  font-size: 48rpx;
  line-height: 64rpx;
}

.company-detail-page__meta,
.company-detail-page__body,
.company-detail-page__empty,
.company-detail-page__map-state {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-secondary-size);
  line-height: var(--ny-font-secondary-line);
  white-space: pre-wrap;
}

.company-detail-page__section {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  padding: 32rpx;
}

.company-detail-page__quick-info,
.company-detail-page__schedule,
.company-detail-page__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}

.company-detail-page__quick-info {
  flex-direction: column;
  gap: 20rpx;
}

.company-detail-page__tag {
  border: 0;
  border-radius: var(--ny-radius-control);
  background: var(--ny-color-filter-bg);
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
  padding: 12rpx 20rpx;
}

.company-detail-page__section-title {
  font-size: 40rpx;
  line-height: 56rpx;
}

.company-detail-page__body {
  color: var(--ny-color-text-secondary);
}

.company-detail-page__map {
  position: relative;
  min-height: 320rpx;
  overflow: hidden;
  border-radius: var(--ny-radius-card);
  background: var(--ny-color-filter-bg);
}

.company-detail-page__map-image {
  width: 100%;
  height: 320rpx;
}

.company-detail-page__map-state {
  position: absolute;
  top: 50%;
  right: 32rpx;
  left: 32rpx;
  z-index: 1;
  text-align: center;
  transform: translateY(-50%);
}

.company-detail-page__map-state.is-error {
  color: var(--ny-color-error);
}

.company-detail-page__album {
  width: 100%;
  white-space: nowrap;
}

.company-detail-page__image {
  width: 520rpx;
  height: 360rpx;
  margin-right: 20rpx;
  border-radius: var(--ny-radius-card);
  vertical-align: top;
}

.ny-large-text.company-detail-page {
  gap: 32rpx;
  padding: 24rpx 32rpx calc(96rpx + env(safe-area-inset-bottom));
}

.ny-large-text.company-detail-page .company-detail-page__title {
  font-size: 56rpx;
  line-height: 72rpx;
}

.ny-large-text.company-detail-page .company-detail-page__section-title {
  font-size: 48rpx;
  line-height: 64rpx;
}

.ny-large-text.company-detail-page .company-detail-page__meta,
.ny-large-text.company-detail-page .company-detail-page__body,
.ny-large-text.company-detail-page .company-detail-page__empty,
.ny-large-text.company-detail-page .company-detail-page__map-state {
  font-size: 36rpx;
  line-height: 56rpx;
}
</style>
