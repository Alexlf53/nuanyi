import { disabilityCertificationPendingView } from './mp-fixture';
import { buildMpRequestURL } from './mp-request';
import type {
  MiniappDisabilityCertificationMaterialDto,
  SubmitMiniappDisabilityCertificationMaterialDto,
  SubmitMiniappDisabilityCertificationRequestDto
} from './miniapp-disability-certification-api';

export interface SafeDisabilityCertificationMaterialView {
  id: string;
  label: string;
  description: string;
  stateText: string;
  availabilityText: string;
  futureText: string;
  actionText: string;
  actionDisabled: boolean;
  actionUnavailableText: string;
  actionKind: 'prepare_upload' | 'view_material' | 'unavailable';
  materialId?: string;
}

const visibleMaterialIds = new Set(disabilityCertificationPendingView.requiredMaterials.map((item) => item.id));
const uploadUnavailableText = '请稍后再试';
const uploadPendingAvailabilityText = '可准备材料';
const uploadPendingFutureText = '准备后仍需确认提交';
const syncedMaterialAvailabilityText = '材料摘要已同步';
const syncedMaterialFutureText = '可通过安全通道查看';

export function isDisabilityCertificationMaterialUploadEnabled() {
  return true;
}

function createUploadActionState() {
  return {
    availabilityText: uploadPendingAvailabilityText,
    futureText: uploadPendingFutureText,
    actionText: '选择材料',
    actionDisabled: !isDisabilityCertificationMaterialUploadEnabled(),
    actionUnavailableText: uploadUnavailableText,
    actionKind: 'prepare_upload' as const
  };
}

function hasVisibleMaterialIdentity(material: SubmitMiniappDisabilityCertificationMaterialDto) {
  return Boolean(material.fileName && material.fileUrl);
}

export function hasSubmittableDisabilityCertificationMaterials(
  data: SubmitMiniappDisabilityCertificationRequestDto | undefined
): data is SubmitMiniappDisabilityCertificationRequestDto {
  return (data?.materials ?? []).some(hasVisibleMaterialIdentity);
}

export function createPendingDisabilityCertificationMaterialViews(): SafeDisabilityCertificationMaterialView[] {
  return disabilityCertificationPendingView.requiredMaterials.map((item) => ({
    ...item,
    stateText: '待上传',
    ...createUploadActionState()
  }));
}

export function createSafeDisabilityCertificationMaterialViews(
  materials: MiniappDisabilityCertificationMaterialDto[] | undefined
): SafeDisabilityCertificationMaterialView[] {
  const materialById = new Map((materials ?? []).map((item) => [item.materialId, item]));

  return disabilityCertificationPendingView.requiredMaterials.map((item) => {
    const material = visibleMaterialIds.has(item.id) ? materialById.get(item.id) : undefined;

    if (!material) {
      return {
        ...item,
        stateText: '待上传',
        ...createUploadActionState()
      };
    }

    const fileSize = typeof material.fileSize === 'number' ? `，大小：${Math.round(material.fileSize / 1024)}KB` : '';
    const uploadedAt = material.uploadedAt ? `上传时间：${material.uploadedAt}` : '上传时间待同步';

    return {
      id: item.id,
      label: item.label,
      description: `${material.fileName}${fileSize}。${uploadedAt}`,
      stateText: '已同步',
      availabilityText: syncedMaterialAvailabilityText,
      futureText: syncedMaterialFutureText,
      actionText: '查看材料',
      actionDisabled: false,
      actionUnavailableText: uploadUnavailableText,
      actionKind: 'view_material',
      materialId: material.materialId
    };
  });
}

export function createMaterialAccessPath(material: SafeDisabilityCertificationMaterialView): string | undefined {
  if (material.actionKind !== 'view_material' || !material.materialId) {
    return undefined;
  }

  return buildMpRequestURL(`/api/v1/materials/${encodeURIComponent(material.materialId)}/miniapp`);
}
