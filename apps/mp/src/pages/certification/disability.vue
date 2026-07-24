<script setup lang="ts">
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import CertificationProgressPanel from '@/components/certification/CertificationProgressPanel.vue';
import SafeMaterialPreview from '@/components/certification/SafeMaterialPreview.vue';
import RuntimeState from '@/components/RuntimeState.vue';
import {
  getDisabilityCertificationReadFailureView,
  getDisabilityCertificationPendingView,
  loadDisabilityCertificationView,
} from '@/adapters/disability-certification-adapter';
import { useLargeText } from '@/composables/useLargeText';

const view = ref(getDisabilityCertificationPendingView());
const loading = ref(true);
const { largeTextEnabled } = useLargeText();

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
  uni.setNavigationBarTitle({ title: '残障认证' });
  await refreshCertificationView();
});

</script>

<template>
  <view class="ny-page disability-cert-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <RuntimeState
      v-if="!loading && view.pendingNotice.state === 'error'"
      :copy="view.pendingNotice"
      @action="refreshCertificationView"
    />

    <template v-else-if="!loading">
      <CertificationProgressPanel
        :status="view.status"
      />
      <SafeMaterialPreview
        :materials="view.requiredMaterials"
      />
    </template>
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
