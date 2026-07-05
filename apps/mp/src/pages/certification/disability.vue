<script setup lang="ts">
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import BottomActionBar from '@/components/BottomActionBar.vue';
import CertificationCapabilityGaps from '@/components/certification/CertificationCapabilityGaps.vue';
import CertificationProgressPanel from '@/components/certification/CertificationProgressPanel.vue';
import CertificationStatusHero from '@/components/certification/CertificationStatusHero.vue';
import SafeMaterialPreview from '@/components/certification/SafeMaterialPreview.vue';
import RuntimeState from '@/components/RuntimeState.vue';
import {
  getDisabilityCertificationStateActionFeedback,
  getDisabilityCertificationPendingView,
  handleDisabilityCertificationMaterialAction,
  loadDisabilityCertificationView,
  type DisabilityCertificationMaterialActionFeedback
} from '@/adapters/disability-certification-adapter';
import { useLargeText } from '@/composables/useLargeText';
import type { DisabilityCertificationPendingViewModel } from '@/types/models';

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
  uni.showToast({ title: view.value.submitUnavailableText, icon: 'none' });
}

function handleStatePrimary(stateId: string) {
  const feedback = getDisabilityCertificationStateActionFeedback(stateId, 'primary', view.value);

  if (feedback.type === 'refresh') {
    void refreshCertificationView();
    return;
  }

  uni.showToast({ title: feedback.title, icon: 'none' });
}

function handleStateSecondary(stateId: string) {
  const feedback = getDisabilityCertificationStateActionFeedback(stateId, 'secondary', view.value);

  if (feedback.type === 'refresh') {
    void refreshCertificationView();
    return;
  }

  uni.showToast({ title: feedback.title, icon: 'none' });
}

function applyMaterialFeedback(feedback: DisabilityCertificationMaterialActionFeedback) {
  if (feedback.type === 'view-material') {
    uni.downloadFile({
      url: feedback.request.url,
      header: feedback.request.header,
      success: ({ tempFilePath }) => {
        uni.openDocument({ filePath: tempFilePath });
      },
      fail: () => {
        uni.showToast({ title: '材料查看暂不可用', icon: 'none' });
      }
    });
    return;
  }

  if (feedback.type === 'material-prepared') {
    view.value = {
      ...view.value,
      requiredMaterials: view.value.requiredMaterials.map((item) => (item.id === feedback.view.id ? feedback.view : item)),
      submitUnavailableText: '待补齐资料'
    };
  }

  uni.showToast({ title: feedback.title, icon: 'none' });
}

async function handleMaterialAction(material: DisabilityCertificationPendingViewModel['requiredMaterials'][number]) {
  applyMaterialFeedback(await handleDisabilityCertificationMaterialAction(material));
}
</script>

<template>
  <view class="ny-page disability-cert-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <CertificationStatusHero :view="view" />

    <RuntimeState v-if="loading" :copy="{ state: 'loading', title: '正在读取认证信息', description: '正在同步最新认证状态和材料摘要。' }" />

    <CertificationProgressPanel :panels="view.statePanels" @primary="handleStatePrimary" @secondary="handleStateSecondary" />

    <RuntimeState :copy="view.pendingNotice" @action="handleSubmit" />

    <SafeMaterialPreview
      description="上传准备中，当前仅展示后续需要准备的材料，不会提交空材料。"
      :hint="view.materialHint"
      :materials="view.requiredMaterials"
      title="待上传材料"
      @material-action="handleMaterialAction"
    />

    <CertificationCapabilityGaps :gaps="view.contractGaps" :privacy-hint="view.privacyHint" />

    <BottomActionBar
      aria-label="残疾人认证操作"
      :primary-disabled="view.actionDisabled"
      :primary-text="view.actionDisabled ? view.submitUnavailableText : view.actionText"
      @primary="handleSubmit"
    />
  </view>
</template>

<style scoped lang="scss">
.disability-cert-page {
  display: flex;
  flex-direction: column;
  gap: var(--ny-space-3);
  padding: 20rpx var(--ny-page-padding-x) calc(160rpx + env(safe-area-inset-bottom));
}

.ny-large-text.disability-cert-page {
  gap: 32rpx;
  padding: 24rpx 32rpx calc(176rpx + env(safe-area-inset-bottom));
}

</style>
