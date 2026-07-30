<script setup lang="ts">
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import {
  disabilityCertificationLevelOptions,
  publicJobDisabilityTypeOptions,
  type DisabilityCertificationMaterialType,
} from '@nuanyi/shared-kernel';
import CertificationProgressPanel from '@/components/certification/CertificationProgressPanel.vue';
import SafeMaterialPreview from '@/components/certification/SafeMaterialPreview.vue';
import BottomActionBar from '@/components/BottomActionBar.vue';
import RuntimeState from '@/components/RuntimeState.vue';
import {
  commitMiniappDisabilityCertificationMaterialUpload,
  deleteMiniappDisabilityCertificationMaterial,
  getDisabilityCertificationPendingView,
  getDisabilityCertificationReadFailureView,
  handleDisabilityCertificationMaterialAction,
  loadDisabilityCertificationView,
  prepareMiniappDisabilityCertificationMaterialUpload,
  submitMiniappDisabilityCertification,
} from '@/adapters/disability-certification-adapter';
import { buildMpRequestURL } from '@/adapters/mp-request';
import { downloadMiniappFile, uploadMiniappPreparedFile } from '@/adapters/miniapp-file-upload';
import {
  getDisabilityCertificationMaterialPreviewMode,
  previewDisabilityCertificationMaterial,
} from '@/adapters/disability-certification-material-preview';
import { fetchMiniappCurrentResume } from '@/adapters/miniapp-resume-api';
import type { DisabilityCertificationPendingViewModel } from '@/types/models';
import { useLargeText } from '@/composables/useLargeText';

interface SelectedFile { path: string; name: string; size: number; mimeType: string; }

const view = ref<DisabilityCertificationPendingViewModel>(getDisabilityCertificationPendingView());
const loading = ref(true);
const saving = ref(false);
const busyKey = ref('');
const materialPreviewPaths = ref<Record<string, string>>({});
const disabilityType = ref('');
const disabilityLevel = ref('');
const { largeTextEnabled } = useLargeText();

async function refreshCertificationView() {
  loading.value = true;
  try {
    view.value = await loadDisabilityCertificationView();
    await hydrateMaterialPreviewPaths();
    if (!disabilityType.value || !disabilityLevel.value) {
      const resume = await fetchMiniappCurrentResume();
      if (!resume) throw new Error('简历资料暂不可用');
      if (!disabilityType.value) {
        disabilityType.value = view.value.disabilityType || (resume.disabilityInfo.disabilityType === '残疾类别待补充' ? '' : resume.disabilityInfo.disabilityType);
      }
      if (!disabilityLevel.value) {
        disabilityLevel.value = view.value.disabilityLevel || (resume.disabilityInfo.disabilityLevel === '等级待补充' ? '' : resume.disabilityInfo.disabilityLevel);
      }
    }
  } catch {
    view.value = getDisabilityCertificationReadFailureView();
  } finally {
    loading.value = false;
  }
}

async function hydrateMaterialPreviewPaths() {
  const previewPaths: Record<string, string> = {};

  await Promise.all(view.value.requiredMaterials.map(async (material) => {
    if (!material.fileId || getDisabilityCertificationMaterialPreviewMode(material.fileName ?? '', material.mimeType) === 'document') return;
    const feedback = await handleDisabilityCertificationMaterialAction(material);
    if (feedback.type !== 'view-material') return;
    previewPaths[material.fileId] = await downloadMiniappFile(
      feedback.request.url,
      'protected',
      feedback.request.header,
    );
  }));

  materialPreviewPaths.value = previewPaths;
}

function chooseCertificationFile(materialType: DisabilityCertificationMaterialType): Promise<SelectedFile | undefined> {
  if (materialType === 'supplementary' && typeof uni.chooseMessageFile === 'function') {
    return new Promise((resolve, reject) => {
      uni.chooseMessageFile({ count: 1, type: 'all', success: (result) => {
        const file = result.tempFiles[0];
        if (!file) return resolve(undefined);
        const name = file.name || file.path.split('/').pop() || '认证材料';
        resolve({ path: file.path, name, size: file.size ?? 0, mimeType: mimeTypeFromName(name) });
      }, fail: reject });
    });
  }

  return new Promise((resolve, reject) => {
    uni.chooseImage({ count: 1, sizeType: ['compressed'], success: (result) => {
      const file = (Array.isArray(result.tempFiles) ? result.tempFiles : [result.tempFiles])[0] as { path: string; size?: number } | undefined;
      if (!file) return resolve(undefined);
      const name = file.path.split('/').pop() || '认证材料.jpg';
      resolve({ path: file.path, name, size: file.size ?? 0, mimeType: mimeTypeFromName(name) });
    }, fail: reject });
  });
}

function mimeTypeFromName(name: string) {
  const extension = name.toLowerCase().split('.').pop();
  if (extension === 'pdf') return 'application/pdf';
  if (extension === 'png') return 'image/png';
  if (extension === 'webp') return 'image/webp';
  return 'image/jpeg';
}

function pickerIndex(options: readonly string[], value: string) {
  const index = options.indexOf(value);
  return index < 0 ? 0 : index;
}

function selectDisabilityType(event: { detail: { value: string } }) {
  disabilityType.value = publicJobDisabilityTypeOptions[Number(event.detail.value)] ?? '';
}

function selectDisabilityLevel(event: { detail: { value: string } }) {
  disabilityLevel.value = disabilityCertificationLevelOptions[Number(event.detail.value)] ?? '';
}

async function handleUpload(materialType: DisabilityCertificationMaterialType, replaceFileId?: string) {
  const key = `${materialType}:${replaceFileId ?? 'new'}`;
  busyKey.value = key;
  try {
    const selected = await chooseCertificationFile(materialType);
    if (!selected) return;
    const preparation = await prepareMiniappDisabilityCertificationMaterialUpload({ materialType, fileName: selected.name, mimeType: selected.mimeType, fileSize: selected.size });
    await uploadMiniappPreparedFile({ uploadUrl: buildMpRequestURL(preparation.uploadUrl), uploadToken: preparation.uploadToken, headers: preparation.headers, filePath: selected.path });
    view.value = await commitMiniappDisabilityCertificationMaterialUpload({ materialType, fileId: preparation.fileId, fileName: selected.name, mimeType: selected.mimeType, fileSize: selected.size, uploadToken: preparation.uploadToken, replaceFileId });
    await hydrateMaterialPreviewPaths();
    materialPreviewPaths.value = { ...materialPreviewPaths.value, [preparation.fileId]: selected.path };
  } catch (uploadError) {
    uni.showToast({ title: uploadError instanceof Error ? uploadError.message : '材料上传失败，请重试', icon: 'none' });
  } finally {
    busyKey.value = '';
  }
}

async function handleRemove(fileId: string) {
  busyKey.value = `remove:${fileId}`;
  try {
    view.value = await deleteMiniappDisabilityCertificationMaterial(fileId);
    const remainingPreviewPaths = { ...materialPreviewPaths.value };
    delete remainingPreviewPaths[fileId];
    materialPreviewPaths.value = remainingPreviewPaths;
  } catch (removeError) {
    uni.showToast({ title: removeError instanceof Error ? removeError.message : '材料删除失败，请重试', icon: 'none' });
  } finally {
    busyKey.value = '';
  }
}

async function handlePreview(material: DisabilityCertificationPendingViewModel['requiredMaterials'][number]) {
  const previewPath = material.fileId ? materialPreviewPaths.value[material.fileId] : undefined;
  if (previewPath) {
    await previewDisabilityCertificationMaterial({
      fileName: material.fileName ?? material.description,
      mimeType: material.mimeType,
      filePath: previewPath,
      previewImage: uni.previewImage,
      openDocument: uni.openDocument,
    });
    return;
  }

  const feedback = await handleDisabilityCertificationMaterialAction(material);
  if (feedback.type === 'toast') {
    uni.showToast({ title: feedback.title, icon: 'none' });
    return;
  }

  try {
    const filePath = await downloadMiniappFile(feedback.request.url, 'protected', feedback.request.header);
    await previewDisabilityCertificationMaterial({
      fileName: material.fileName ?? material.description,
      mimeType: material.mimeType,
      filePath,
      previewImage: uni.previewImage,
      openDocument: uni.openDocument,
    });
  } catch {
    uni.showToast({ title: '材料查看失败，请重试', icon: 'none' });
  }
}

async function handleSubmit() {
  if (saving.value) return;
  const materials = view.value.requiredMaterials;
  if (!materials.some((item) => item.materialType === 'certificate_front' && item.fileId) || !materials.some((item) => item.materialType === 'certificate_back' && item.fileId)) {
    uni.showToast({ title: '请先上传残疾证正反面', icon: 'none' });
    return;
  }
  if (!disabilityType.value.trim() || !disabilityLevel.value.trim()) {
    uni.showToast({ title: '请补齐认证信息', icon: 'none' });
    return;
  }
  saving.value = true;
  try {
    view.value = await submitMiniappDisabilityCertification({ disabilityType: disabilityType.value.trim(), disabilityLevel: disabilityLevel.value.trim() });
    uni.$emit('profile-overview-changed');
    uni.showToast({ title: '认证资料已提交', icon: 'none' });
  } catch (submitError) {
    uni.showToast({ title: submitError instanceof Error ? submitError.message : '认证提交失败，请重试', icon: 'none' });
  } finally {
    saving.value = false;
  }
}

onLoad(async () => {
  uni.setNavigationBarTitle({ title: '残障认证' });
  await refreshCertificationView();
});
</script>

<template>
  <view class="ny-page disability-cert-page" :class="{ 'ny-large-text': largeTextEnabled }">
    <RuntimeState v-if="!loading && view.pendingNotice.state === 'error'" :copy="view.pendingNotice" @action="refreshCertificationView" />
    <template v-else-if="!loading">
      <CertificationProgressPanel :status="view.status" />
      <view class="disability-cert-page__form ny-card">
        <view class="disability-cert-page__field">
          <text class="disability-cert-page__label">残障类别</text>
          <picker mode="selector" :range="publicJobDisabilityTypeOptions" :value="pickerIndex(publicJobDisabilityTypeOptions, disabilityType)" :disabled="view.actionDisabled" @change="selectDisabilityType">
            <view class="disability-cert-page__select" :class="{ 'is-placeholder': !disabilityType }">{{ disabilityType || '请选择残障类别' }}</view>
          </picker>
        </view>
        <view class="disability-cert-page__field">
          <text class="disability-cert-page__label">残障等级</text>
          <picker mode="selector" :range="disabilityCertificationLevelOptions" :value="pickerIndex(disabilityCertificationLevelOptions, disabilityLevel)" :disabled="view.actionDisabled" @change="selectDisabilityLevel">
            <view class="disability-cert-page__select" :class="{ 'is-placeholder': !disabilityLevel }">{{ disabilityLevel || '请选择残障等级' }}</view>
          </picker>
        </view>
      </view>
      <SafeMaterialPreview :materials="view.requiredMaterials" :preview-paths="materialPreviewPaths" :busy-key="busyKey" :disabled="view.actionDisabled" :read-only="view.status.key === 'approved'" @upload="handleUpload" @remove="handleRemove" @preview="handlePreview" />
    </template>
    <BottomActionBar v-if="!loading && view.pendingNotice.state !== 'error' && !view.actionDisabled" aria-label="残障认证操作" :primary-text="view.actionText" :primary-disabled="saving || Boolean(busyKey)" @primary="handleSubmit" />
  </view>
</template>

<style scoped lang="scss">
.disability-cert-page { display: flex; flex-direction: column; gap: var(--ny-space-3); padding: 20rpx var(--ny-page-padding-x) calc(160rpx + env(safe-area-inset-bottom)); }
.disability-cert-page__form { display: flex; flex-direction: column; gap: 20rpx; padding: 28rpx; }
.disability-cert-page__field { display: flex; flex-direction: column; gap: 10rpx; }
.disability-cert-page__label { color: var(--ny-color-text-secondary); font-size: var(--ny-font-assist-size); }
.disability-cert-page__select { display: flex; min-height: 88rpx; align-items: center; padding: 0 24rpx; border-radius: var(--ny-radius-control); background: var(--ny-color-filter-bg); color: var(--ny-color-text-primary); line-height: 40rpx; }
.disability-cert-page__select.is-placeholder { color: var(--ny-color-text-muted); }
:global(.ny-large-text.disability-cert-page) { gap: 32rpx; padding: 24rpx 32rpx calc(176rpx + env(safe-area-inset-bottom)); }
</style>
