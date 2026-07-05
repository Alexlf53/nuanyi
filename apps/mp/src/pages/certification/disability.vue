<script setup lang="ts">
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import CertificationCapabilityGaps from '@/components/certification/CertificationCapabilityGaps.vue';
import CertificationProgressPanel from '@/components/certification/CertificationProgressPanel.vue';
import CertificationStatusHero from '@/components/certification/CertificationStatusHero.vue';
import SafeMaterialPreview from '@/components/certification/SafeMaterialPreview.vue';
import RuntimeState from '@/components/RuntimeState.vue';
import {
  getDisabilityCertificationStateActionFeedback,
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

  uni.showToast({ title: 'message' in result ? result.message : '认证状态以平台同步为准', icon: 'none' });
}

function handleStatePrimary(stateId: string) {
  const feedback = getDisabilityCertificationStateActionFeedback(stateId, 'primary');

  if (feedback.type === 'refresh') {
    void refreshCertificationView();
    return;
  }

  uni.showToast({ title: feedback.title, icon: 'none' });
}

function handleStateSecondary(stateId: string) {
  const feedback = getDisabilityCertificationStateActionFeedback(stateId, 'secondary');

  if (feedback.type === 'refresh') {
    void refreshCertificationView();
    return;
  }

  uni.showToast({ title: feedback.title, icon: 'none' });
}

function handleMaterialAction(message: string) {
  uni.showToast({ title: message, icon: 'none' });
}
</script>

<template>
  <view class="ny-page disability-cert-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <CertificationStatusHero :view="view" />

    <RuntimeState v-if="loading" :copy="{ state: 'loading', title: '正在读取认证信息', description: '正在同步最新认证状态和材料摘要。' }" />

    <CertificationProgressPanel :panels="view.statePanels" @primary="handleStatePrimary" @secondary="handleStateSecondary" />

    <RuntimeState :copy="view.pendingNotice" @action="handleSubmit" />

    <SafeMaterialPreview
      description="上传能力待接入，当前仅展示后续需要准备的材料，不会提交空材料。"
      :hint="view.materialHint"
      :materials="view.requiredMaterials"
      title="待上传材料"
      @material-action="handleMaterialAction"
    />

    <CertificationCapabilityGaps :gaps="view.contractGaps" :privacy-hint="view.privacyHint" />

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

.disability-cert-page__action {
  display: flex;
  min-height: 88rpx;
  align-items: center;
  justify-content: center;
  margin-top: 4rpx;
  line-height: var(--ny-font-body-line);
}

.disability-cert-page__action--disabled {
  color: var(--ny-color-text-disabled);
}

.ny-large-text.disability-cert-page {
  gap: 32rpx;
  padding: 24rpx 32rpx calc(48rpx + env(safe-area-inset-bottom));
}

.ny-large-text.disability-cert-page .disability-cert-page__action {
  min-height: 96rpx;
}

</style>
