<script setup lang="ts">
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import BottomActionBar from '@/components/BottomActionBar.vue';
import CertificationProgressPanel from '@/components/certification/CertificationProgressPanel.vue';
import CertificationStatusHero from '@/components/certification/CertificationStatusHero.vue';
import SafeMaterialPreview from '@/components/certification/SafeMaterialPreview.vue';
import RuntimeState from '@/components/RuntimeState.vue';
import StatusBadge from '@/components/StatusBadge.vue';
import {
  getDisabilityCertificationStateActionFeedback,
  getDisabilityCertificationSubmissionFailureView,
  handleDisabilityCertificationMaterialAction,
  getDisabilityCertificationPendingView,
  loadDisabilityCertificationView,
  submitDisabilityCertification
} from '@/adapters/disability-certification-adapter';
import { useLargeText } from '@/composables/useLargeText';
import type { SubmitMiniappDisabilityCertificationRequestDto } from '@/adapters/miniapp-disability-certification-api';

const view = ref(getDisabilityCertificationPendingView());
const loading = ref(true);
const submitting = ref(false);
const certificateFrontImage = ref('');
const certificateBackImage = ref('');
const holderName = ref('李明');
const certificateNumber = ref('330000000000000000');
const preparedMaterials = ref<SubmitMiniappDisabilityCertificationRequestDto['materials']>([]);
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
  if (submitting.value) {
    return;
  }

  if (!certificateFrontImage.value || !certificateBackImage.value) {
    uni.showToast({ title: '请先上传残疾证正反面', icon: 'none' });
    return;
  }

  if (!holderName.value.trim() || !certificateNumber.value.trim()) {
    uni.showToast({ title: '请补全姓名和证件号', icon: 'none' });
    return;
  }

  if (preparedMaterials.value.length < 2) {
    uni.showToast({ title: '请先等待材料准备完成', icon: 'none' });
    return;
  }

  submitting.value = true;
  try {
    view.value = await submitDisabilityCertification({
      certificateNumber: certificateNumber.value.trim(),
      disabilityType: holderName.value.trim(),
      materials: preparedMaterials.value
    });
    uni.showToast({ title: '资料已提交，请等待审核结果同步', icon: 'none' });
    await refreshCertificationView();
  } catch {
    view.value = getDisabilityCertificationSubmissionFailureView(view.value);
  } finally {
    submitting.value = false;
  }
}

async function handleStateAction(stateId: string, action: 'primary' | 'secondary') {
  const feedback = getDisabilityCertificationStateActionFeedback(stateId, action, view.value);
  if (feedback.type === 'refresh') {
    await refreshCertificationView();
    return;
  }

  uni.showToast({ title: feedback.title, icon: 'none' });
}

async function prepareCertificateMaterial(side: 'front' | 'back') {
  const materialView = view.value.requiredMaterials.find((item) => item.id === 'certificate-material');
  if (!materialView) {
    uni.showToast({ title: '材料准备暂不可用', icon: 'none' });
    return;
  }

  const result = await handleDisabilityCertificationMaterialAction(materialView);
  if (result.type === 'toast') {
    uni.showToast({ title: result.title, icon: 'none' });
    return;
  }

  if (result.type !== 'material-prepared') {
    uni.showToast({ title: '材料准备暂不可用', icon: 'none' });
    return;
  }

  if (side === 'front') {
    preparedMaterials.value = [result.material, preparedMaterials.value[1]].filter(Boolean) as SubmitMiniappDisabilityCertificationRequestDto['materials'];
  } else {
    preparedMaterials.value = [preparedMaterials.value[0], result.material].filter(Boolean) as SubmitMiniappDisabilityCertificationRequestDto['materials'];
  }
}

function chooseCertificateImage(side: 'front' | 'back') {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: async ({ tempFilePaths }) => {
      const [imagePath] = tempFilePaths;

      if (!imagePath) {
        return;
      }

      if (side === 'front') {
        certificateFrontImage.value = imagePath;
      } else {
        certificateBackImage.value = imagePath;
      }

      await prepareCertificateMaterial(side);
      uni.showToast({ title: '已选择图片并完成材料准备', icon: 'none' });
    },
    fail: () => {
      uni.showToast({ title: '暂未选择图片', icon: 'none' });
    }
  });
}

function previewCertificateImage(imagePath: string) {
  if (!imagePath) {
    return;
  }

  uni.previewImage({
    current: imagePath,
    urls: [imagePath]
  });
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
        title="已同步材料"
        :description="view.materialHint"
        hint="已同步材料。"
        :materials="view.requiredMaterials"
      />
      <view v-if="view.resubmit?.available" class="disability-cert-page__resubmit ny-card" role="status">
        <text class="disability-cert-page__resubmit-title">可重新提交</text>
        <text class="disability-cert-page__resubmit-copy">{{ view.resubmit.message }}</text>
      </view>
    </template>

    <template v-if="!loading && !view.actionDisabled && view.pendingNotice.state !== 'error'">
      <view class="disability-cert-page__form-card">
      <view class="disability-cert-page__section-head">
        <text class="disability-cert-page__section-title">残疾证上传</text>
      </view>

      <view class="disability-cert-page__upload-grid">
        <button class="disability-cert-page__upload" aria-label="上传残疾证正面" @tap="chooseCertificateImage('front')">
          <image
            v-if="certificateFrontImage"
            class="disability-cert-page__upload-image"
            mode="aspectFill"
            :src="certificateFrontImage"
            @tap.stop="previewCertificateImage(certificateFrontImage)"
          />
          <template v-else>
            <text class="disability-cert-page__upload-plus">+</text>
            <text class="disability-cert-page__upload-title">残疾证正面</text>
            <text class="disability-cert-page__upload-hint">上传图片</text>
          </template>
        </button>

        <button class="disability-cert-page__upload" aria-label="上传残疾证反面" @tap="chooseCertificateImage('back')">
          <image
            v-if="certificateBackImage"
            class="disability-cert-page__upload-image"
            mode="aspectFill"
            :src="certificateBackImage"
            @tap.stop="previewCertificateImage(certificateBackImage)"
          />
          <template v-else>
            <text class="disability-cert-page__upload-plus">+</text>
            <text class="disability-cert-page__upload-title">残疾证反面</text>
            <text class="disability-cert-page__upload-hint">上传图片</text>
          </template>
        </button>
      </view>

      <view class="disability-cert-page__field-list">
        <label class="disability-cert-page__field">
          <text class="disability-cert-page__label">残疾人姓名</text>
          <input v-model="holderName" class="disability-cert-page__input" aria-label="残疾人姓名" placeholder="请填写残疾人姓名" />
        </label>

        <label class="disability-cert-page__field">
          <text class="disability-cert-page__label">证件号</text>
          <input v-model="certificateNumber" class="disability-cert-page__input" aria-label="残疾证证件号" placeholder="请填写残疾证证件号" />
        </label>
      </view>
      </view>

      <BottomActionBar
        aria-label="残疾人认证操作"
        :primary-disabled="submitting"
        :primary-text="submitting ? '提交中' : '提交审核'"
        @primary="handleSubmit"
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

.disability-cert-page__header,
.disability-cert-page__form-card {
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

.disability-cert-page__form-card {
  display: flex;
  flex-direction: column;
  gap: 32rpx;
}

.disability-cert-page__section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.disability-cert-page__section-title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-section-size);
  font-weight: 800;
  line-height: var(--ny-font-section-line);
}

.disability-cert-page__upload-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20rpx;
}

.disability-cert-page__upload {
  display: flex;
  min-width: 0;
  min-height: 220rpx;
  align-items: center;
  flex-direction: column;
  justify-content: center;
  gap: 8rpx;
  border: 2rpx dashed var(--ny-color-border-strong);
  border-radius: var(--ny-radius-card);
  background: var(--ny-color-filter-bg);
  color: var(--ny-color-text-secondary);
  padding: 20rpx;
  overflow: hidden;
}

.disability-cert-page__upload::after {
  border: 0;
}

.disability-cert-page__upload-image {
  width: 100%;
  height: 180rpx;
  border-radius: var(--ny-radius-control);
}

.disability-cert-page__upload-plus {
  color: var(--ny-color-primary);
  font-size: 52rpx;
  font-weight: 700;
  line-height: 60rpx;
}

.disability-cert-page__upload-title {
  color: var(--ny-color-title);
  font-size: var(--ny-font-secondary-size);
  font-weight: 800;
  line-height: var(--ny-font-secondary-line);
  text-align: center;
}

.disability-cert-page__upload-hint {
  color: var(--ny-color-text-muted);
  font-size: var(--ny-font-assist-size);
  line-height: var(--ny-font-assist-line);
  text-align: center;
}

.disability-cert-page__field-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.disability-cert-page__field {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.disability-cert-page__label {
  color: var(--ny-color-text-secondary);
  font-size: var(--ny-font-secondary-size);
  font-weight: 700;
  line-height: var(--ny-font-secondary-line);
}

.disability-cert-page__input {
  min-height: 88rpx;
  border: 1rpx solid var(--ny-color-border);
  border-radius: var(--ny-radius-control);
  background: var(--ny-color-card-bg);
  color: var(--ny-color-text-primary);
  font-size: var(--ny-font-body-size);
  line-height: var(--ny-font-body-line);
  padding: 0 24rpx;
}

.ny-large-text.disability-cert-page {
  gap: 32rpx;
  padding: 24rpx 32rpx calc(176rpx + env(safe-area-inset-bottom));
}

.ny-large-text.disability-cert-page .disability-cert-page__header,
.ny-large-text.disability-cert-page .disability-cert-page__form-card {
  padding: 36rpx;
}

.ny-large-text.disability-cert-page .disability-cert-page__title {
  font-size: 44rpx;
  line-height: 64rpx;
}

.ny-large-text.disability-cert-page .disability-cert-page__upload-grid {
  grid-template-columns: 1fr;
}

.ny-large-text.disability-cert-page .disability-cert-page__upload {
  min-height: 240rpx;
}

.ny-large-text.disability-cert-page .disability-cert-page__input {
  min-height: 96rpx;
  font-size: 36rpx;
  line-height: 54rpx;
}

</style>
