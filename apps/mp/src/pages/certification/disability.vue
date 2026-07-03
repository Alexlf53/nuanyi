<script setup lang="ts">
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import StatusBadge from '@/components/StatusBadge.vue';
import RuntimeState from '@/components/RuntimeState.vue';
import {
  getDisabilityCertificationPendingView,
  loadDisabilityCertificationView,
  submitDisabilityCertification
} from '@/adapters/disability-certification-adapter';
import { useLargeText } from '@/composables/useLargeText';

const view = ref(getDisabilityCertificationPendingView());
const loading = ref(true);
const { largeTextEnabled } = useLargeText();

async function refreshCertificationView() {
  loading.value = true;
  view.value = await loadDisabilityCertificationView();
  loading.value = false;
}

onLoad(async () => {
  await refreshCertificationView();
});

async function handleSubmit() {
  const result = await submitDisabilityCertification();

  uni.showToast({ title: 'message' in result ? result.message : '认证状态以平台返回为准', icon: 'none' });
}

function handleStatePrimary(stateId: string) {
  if (stateId === 'pending_review' || stateId === 'approved') {
    void refreshCertificationView();
    return;
  }

  uni.showToast({ title: stateId === 'rejected' ? '重新提交待材料上传能力接入' : '材料上传能力未接入', icon: 'none' });
}

function handleStateSecondary(stateId: string) {
  const titleMap: Record<string, string> = {
    not_submitted: '请查看下方资料清单',
    pending_review: '材料摘要来自平台接口',
    approved: '材料摘要来自平台接口',
    rejected: '驳回说明以平台返回为准'
  };

  uni.showToast({ title: titleMap[stateId] ?? '认证状态以平台返回为准', icon: 'none' });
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
        <StatusBadge :text="view.status.label" :tone="view.status.tone" />
      </view>
      <text class="disability-cert-page__desc">{{ view.description }}</text>
      <text class="disability-cert-page__value">{{ view.valueText }}</text>
      <text class="disability-cert-page__source">状态来源：{{ view.status.sourceText }}</text>
    </view>

    <RuntimeState v-if="loading" :copy="{ state: 'loading', title: '正在读取认证信息', description: '正在同步平台返回的认证状态和材料摘要。' }" />

    <view class="disability-cert-page__section ny-card">
      <text class="ny-section-title">认证进度</text>
      <view class="disability-cert-page__states">
        <view
          v-for="state in view.statePanels"
          :key="state.id"
          class="disability-cert-page__state"
          :class="{ 'disability-cert-page__state--active': state.active }"
        >
          <view class="disability-cert-page__state-head">
            <text class="disability-cert-page__state-title">{{ state.title }}</text>
            <StatusBadge :text="state.label" :tone="state.tone" />
          </view>
          <text class="disability-cert-page__state-desc">{{ state.description }}</text>
          <view class="disability-cert-page__state-actions">
            <button class="ny-plain-button disability-cert-page__state-action disability-cert-page__state-action--primary" @tap="handleStatePrimary(state.id)">
              {{ state.primaryActionText }}
            </button>
            <button class="ny-plain-button disability-cert-page__state-action" @tap="handleStateSecondary(state.id)">
              {{ state.secondaryActionText }}
            </button>
          </view>
        </view>
      </view>
    </view>

    <RuntimeState :copy="view.pendingNotice" @action="handleSubmit" />

    <view class="disability-cert-page__section ny-card">
      <text class="ny-section-title">待上传材料</text>
      <text class="disability-cert-page__hint">上传能力待接入，当前仅展示后续需要准备的材料，不会提交空材料。</text>
      <view class="disability-cert-page__materials">
        <view v-for="item in view.requiredMaterials" :key="item.id" class="disability-cert-page__material">
          <view class="disability-cert-page__material-copy">
            <text class="disability-cert-page__material-title">{{ item.label }}</text>
            <text class="disability-cert-page__material-desc">{{ item.description }}</text>
          </view>
          <text class="disability-cert-page__material-state">{{ item.stateText }}</text>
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

    <button class="ny-plain-button disability-cert-page__action" :class="{ 'disability-cert-page__action--disabled': view.actionDisabled }" @tap="handleSubmit">
      {{ view.actionDisabled ? view.submitUnavailableText : view.actionText }}
    </button>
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
.disability-cert-page__source,
.disability-cert-page__state-desc,
.disability-cert-page__material-desc {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.disability-cert-page__value {
  color: var(--ny-color-title);
  font-weight: 700;
}

.disability-cert-page__source {
  color: var(--ny-color-text-muted);
}

.disability-cert-page__states {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16rpx;
}

.disability-cert-page__state {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 12rpx;
  border: 1rpx solid var(--ny-color-border);
  border-radius: var(--ny-radius-panel);
  background: var(--ny-color-card-bg);
  padding: 20rpx;
}

.disability-cert-page__state--active {
  border-color: var(--ny-color-warning);
  background: var(--ny-color-warning-bg);
}

.disability-cert-page__state-head {
  display: flex;
  min-width: 0;
  flex-direction: column;
  align-items: flex-start;
  gap: 10rpx;
}

.disability-cert-page__state-title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-body-size);
  font-weight: 900;
  line-height: var(--ny-font-body-line);
}

.disability-cert-page__state-actions {
  display: flex;
  min-width: 0;
  flex-wrap: wrap;
  gap: 12rpx;
}

.disability-cert-page__state-action {
  min-width: 0;
  height: 64rpx;
  flex: 1;
  border-color: var(--ny-color-border);
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-tag-size);
  line-height: 64rpx;
  text-align: center;
}

.disability-cert-page__state-action--primary {
  border-color: var(--ny-color-primary);
  color: var(--ny-color-primary);
  font-weight: 800;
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

.disability-cert-page__action--disabled {
  color: var(--ny-color-text-disabled);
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
.ny-large-text.disability-cert-page .disability-cert-page__states,
.ny-large-text.disability-cert-page .disability-cert-page__material {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}
</style>
