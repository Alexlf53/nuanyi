<script setup lang="ts">
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import CertificationProgressPanel from '@/components/certification/CertificationProgressPanel.vue';
import CertificationStatusHero from '@/components/certification/CertificationStatusHero.vue';
import SafeMaterialPreview from '@/components/certification/SafeMaterialPreview.vue';
import RuntimeState from '@/components/RuntimeState.vue';
import StatusBadge from '@/components/StatusBadge.vue';
import {
  getDisabilityCertificationStateActionFeedback,
  getDisabilityCertificationReadFailureView,
  getDisabilityCertificationPendingView,
  loadDisabilityCertificationView,
} from '@/adapters/disability-certification-adapter';
import { useLargeText } from '@/composables/useLargeText';
import { useDisabilityCertificationPreflight } from './useDisabilityCertificationPreflight';

const view = ref(getDisabilityCertificationPendingView());
const loading = ref(true);
const { largeTextEnabled } = useLargeText();
const { materialPreview, unavailableNotice, resubmitNotice } = useDisabilityCertificationPreflight(view);

async function refreshCertificationView() {
  loading.value = true;
  try {
    view.value = await loadDisabilityCertificationView();
  } catch {
    view.value = getDisabilityCertificationReadFailureView();
  } finally {
    loading.value = false;
  }
}

onLoad(async () => {
  await refreshCertificationView();
});

async function handleStateAction(stateId: string, action: 'primary' | 'secondary') {
  const feedback = getDisabilityCertificationStateActionFeedback(stateId, action, view.value);
  if (feedback.type === 'refresh') {
    await refreshCertificationView();
    return;
  }

  uni.showToast({ title: feedback.title, icon: 'none' });
}

</script>

<template>
  <view class="ny-page disability-cert-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <view class="disability-cert-page__header">
      <view class="disability-cert-page__title-row">
        <text class="disability-cert-page__title">残疾人认证</text>
        <StatusBadge :text="loading ? '同步中' : view.status.label" :tone="loading ? 'info' : view.status.tone" />
      </view>
    </view>

    <RuntimeState
      v-if="!loading && view.pendingNotice.state === 'error'"
      :copy="view.pendingNotice"
      @action="refreshCertificationView"
    />

    <template v-else-if="!loading">
      <CertificationStatusHero :view="view" />
      <CertificationProgressPanel
        :panels="view.statePanels"
        @primary="handleStateAction($event, 'primary')"
        @secondary="handleStateAction($event, 'secondary')"
      />
      <SafeMaterialPreview
        :title="materialPreview.title"
        :description="materialPreview.description"
        :hint="materialPreview.hint"
        :materials="materialPreview.materials"
      />
      <view v-if="resubmitNotice" class="disability-cert-page__resubmit ny-card" role="status">
        <text class="disability-cert-page__resubmit-title">{{ resubmitNotice.title }}</text>
        <text class="disability-cert-page__resubmit-copy">{{ resubmitNotice.description }}</text>
      </view>
    </template>

    <view v-if="!loading && view.pendingNotice.state !== 'error'" class="disability-cert-page__unavailable ny-card" role="status" aria-label="认证资料暂不可提交">
      <text class="disability-cert-page__unavailable-title">{{ unavailableNotice.title }}</text>
      <text class="disability-cert-page__unavailable-copy">{{ unavailableNotice.description }}</text>
    </view>
  </view>
</template>

<style scoped lang="scss">
.disability-cert-page {
  display: flex;
  flex-direction: column;
  gap: var(--ny-space-3);
  padding: 20rpx var(--ny-page-padding-x) calc(160rpx + env(safe-area-inset-bottom));
}

.disability-cert-page__header,
.disability-cert-page__unavailable {
  border: 1rpx solid var(--ny-color-border);
  border-radius: var(--ny-radius-card);
  background: var(--ny-color-card-bg);
  padding: 32rpx;
}

.disability-cert-page__resubmit {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  border-color: var(--ny-color-error);
  background: var(--ny-color-error-bg);
  padding: 28rpx 32rpx;
}

.disability-cert-page__resubmit-title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-body-size);
  font-weight: 900;
  line-height: var(--ny-font-body-line);
}

.disability-cert-page__resubmit-copy {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.disability-cert-page__title-row {
  display: flex;
  min-width: 0;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
}

.disability-cert-page__title {
  min-width: 0;
  color: var(--ny-color-title);
  font-size: var(--ny-font-title-size);
  font-weight: 900;
  line-height: var(--ny-font-title-line);
  overflow-wrap: anywhere;
}

.disability-cert-page__unavailable {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.disability-cert-page__unavailable-title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-section-size);
  font-weight: 800;
  line-height: var(--ny-font-section-line);
}

.disability-cert-page__unavailable-copy {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
}

.ny-large-text.disability-cert-page {
  gap: 32rpx;
  padding: 24rpx 32rpx calc(176rpx + env(safe-area-inset-bottom));
}

.ny-large-text.disability-cert-page .disability-cert-page__header,
.ny-large-text.disability-cert-page .disability-cert-page__unavailable {
  padding: 36rpx;
}

.ny-large-text.disability-cert-page .disability-cert-page__title {
  font-size: 44rpx;
  line-height: 64rpx;
}

</style>
