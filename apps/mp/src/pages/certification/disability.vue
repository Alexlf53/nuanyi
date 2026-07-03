<script setup lang="ts">
import StatusBadge from '@/components/StatusBadge.vue';
import { getDisabilityCertificationPendingView } from '@/adapters/disability-certification-adapter';
import { useLargeText } from '@/composables/useLargeText';

const view = getDisabilityCertificationPendingView();
const { largeTextEnabled } = useLargeText();

function showPendingToast() {
  uni.showToast({ title: '认证资料提交待平台接口接入', icon: 'none' });
}
</script>

<template>
  <view class="ny-page disability-cert-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <view class="disability-cert-page__hero ny-card">
      <view class="disability-cert-page__hero-head">
        <view class="disability-cert-page__hero-copy">
          <text class="disability-cert-page__eyebrow">账号资质</text>
          <text class="disability-cert-page__title">{{ view.title }}</text>
        </view>
        <StatusBadge :text="view.statusText" tone="warning" />
      </view>
      <text class="disability-cert-page__desc">{{ view.description }}</text>
      <text class="disability-cert-page__value">{{ view.valueText }}</text>
    </view>

    <view class="disability-cert-page__notice ny-card">
      <text class="ny-section-title">{{ view.pendingNotice.title }}</text>
      <text class="disability-cert-page__desc">{{ view.pendingNotice.description }}</text>
    </view>

    <view class="disability-cert-page__section ny-card">
      <text class="ny-section-title">后续资料清单</text>
      <view class="disability-cert-page__materials">
        <view v-for="item in view.requiredMaterials" :key="item.id" class="disability-cert-page__material">
          <view class="disability-cert-page__material-copy">
            <text class="disability-cert-page__material-title">{{ item.label }}</text>
            <text class="disability-cert-page__material-desc">{{ item.description }}</text>
          </view>
          <text class="disability-cert-page__material-state">待接入</text>
        </view>
      </view>
      <text class="disability-cert-page__hint">{{ view.materialHint }}</text>
    </view>

    <view class="disability-cert-page__section ny-card">
      <text class="ny-section-title">等待接口契约</text>
      <view class="disability-cert-page__chips">
        <text v-for="gap in view.contractGaps" :key="gap" class="disability-cert-page__chip">{{ gap }}</text>
      </view>
      <text class="disability-cert-page__hint">{{ view.privacyHint }}</text>
    </view>

    <button class="ny-plain-button disability-cert-page__action" @tap="showPendingToast">{{ view.actionText }}</button>
  </view>
</template>

<style scoped lang="scss">
.disability-cert-page {
  display: flex;
  flex-direction: column;
  gap: var(--ny-space-3);
  padding: 20rpx var(--ny-page-padding-x) calc(40rpx + env(safe-area-inset-bottom));
}

.disability-cert-page__hero,
.disability-cert-page__notice,
.disability-cert-page__section {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 20rpx;
  padding: 32rpx;
}

.disability-cert-page__hero-head {
  display: flex;
  min-width: 0;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24rpx;
}

.disability-cert-page__hero-copy,
.disability-cert-page__material-copy {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 8rpx;
}

.disability-cert-page__eyebrow {
  color: var(--ny-color-primary);
  font-size: var(--ny-font-assist-size);
  font-weight: 800;
  line-height: var(--ny-font-assist-line);
}

.disability-cert-page__title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-title-size);
  font-weight: 900;
  line-height: var(--ny-font-title-line);
}

.disability-cert-page__desc,
.disability-cert-page__value,
.disability-cert-page__hint,
.disability-cert-page__material-desc {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.disability-cert-page__value {
  color: var(--ny-color-title);
  font-weight: 700;
}

.disability-cert-page__materials {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.disability-cert-page__material {
  display: flex;
  min-width: 0;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24rpx;
  border-bottom: 1rpx solid var(--ny-color-border);
  padding: 22rpx 0;
}

.disability-cert-page__material:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}

.disability-cert-page__material-title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-body-size);
  font-weight: 800;
  line-height: var(--ny-font-body-line);
}

.disability-cert-page__material-state {
  flex-shrink: 0;
  border-radius: var(--ny-radius-pill);
  background: var(--ny-color-warning-bg);
  color: var(--ny-color-warning);
  font-size: var(--ny-font-tag-size);
  font-weight: 800;
  line-height: var(--ny-font-tag-line);
  padding: 4rpx 16rpx;
}

.disability-cert-page__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.disability-cert-page__chip {
  border-radius: var(--ny-radius-pill);
  background: var(--ny-color-filter-bg);
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-tag-size);
  font-weight: 700;
  line-height: var(--ny-font-tag-line);
  padding: 8rpx 18rpx;
}

.disability-cert-page__action {
  margin-top: 4rpx;
}

.ny-large-text.disability-cert-page {
  gap: 32rpx;
  padding: 24rpx 32rpx calc(48rpx + env(safe-area-inset-bottom));
}

.ny-large-text.disability-cert-page .disability-cert-page__hero,
.ny-large-text.disability-cert-page .disability-cert-page__notice,
.ny-large-text.disability-cert-page .disability-cert-page__section {
  border-radius: 40rpx;
  padding: 40rpx 32rpx;
}

.ny-large-text.disability-cert-page .disability-cert-page__hero-head,
.ny-large-text.disability-cert-page .disability-cert-page__material {
  flex-direction: column;
  align-items: flex-start;
}
</style>
