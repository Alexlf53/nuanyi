<script setup lang="ts">
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import StatusBadge from '@/components/StatusBadge.vue';
import { getApplicationCheckData, loadApplicationCheckData } from '@/adapters/mp-adapter';
import { runMockNavigation } from '@/adapters/mp-navigation';
import { useLargeText } from '@/composables/useLargeText';

const data = ref(getApplicationCheckData());
const { largeTextEnabled } = useLargeText();

onLoad(async (query) => {
  data.value = await loadApplicationCheckData(query?.jobId);
});

function openApplicationDetail() {
  uni.navigateTo({ url: `/pages/applications/detail?id=${data.value.fallbackApplicationId}` });
}

function openRecords() {
  uni.switchTab({ url: '/pages/records/index' });
}
</script>

<template>
  <view class="ny-page application-check" :class="{ 'ny-large-text': largeTextEnabled }">
    <view class="application-check__summary ny-card">
      <text class="application-check__eyebrow">投递前置校验</text>
      <text class="application-check__title">完成以下资料后可继续投递</text>
      <text class="application-check__desc">{{ data.job.title }} · {{ data.job.companyName }} · {{ data.job.salaryRange }}</text>
    </view>

    <view class="application-check__list ny-card">
      <view v-for="item in data.items" :key="item.id" class="application-check__item" role="button" :aria-label="`${item.title}，${item.statusText}，${item.actionText}`" @tap="runMockNavigation(item.mockAction)">
        <view class="application-check__item-copy">
          <text class="application-check__item-title">{{ item.title }}</text>
          <text class="application-check__item-status">{{ item.statusText }}</text>
        </view>
        <StatusBadge :text="item.complete ? '已完成' : item.actionText" :tone="item.complete ? 'success' : 'warning'" />
      </view>
    </view>

    <view class="application-check__list ny-card">
      <text class="ny-section-title">简历缺失字段</text>
      <view v-for="field in data.resumeMissingFields" :key="field" class="application-check__missing">
        <text>需补齐：{{ field }}</text>
      </view>
      <text class="application-check__hint">后端投递校验未接入前，此处仅展示字段矩阵结构；正式规则应由 API 返回。</text>
    </view>

    <view class="application-check__actions">
      <button class="ny-primary-button" @tap="openApplicationDetail">补齐资料并继续投递</button>
      <button class="ny-plain-button" @tap="openRecords">查看投递记录</button>
    </view>
  </view>
</template>

<style scoped lang="scss">
.application-check {
  display: flex;
  flex-direction: column;
  gap: var(--ny-space-3);
  padding: 20rpx var(--ny-page-padding-x) 220rpx;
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
.application-check__missing {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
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

.application-check__item-title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-body-size);
  font-weight: 800;
  line-height: var(--ny-font-body-line);
}

.application-check__actions {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  padding: 20rpx 32rpx calc(20rpx + env(safe-area-inset-bottom));
  border-top: 1rpx solid var(--ny-color-border);
  background: var(--ny-color-card-bg);
}

.ny-large-text.application-check {
  gap: 32rpx;
  padding: 24rpx 32rpx 240rpx;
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

.ny-large-text.application-check .application-check__actions {
  gap: 16rpx;
  padding-top: 16rpx;
  padding-bottom: calc(16rpx + env(safe-area-inset-bottom));
}
</style>
