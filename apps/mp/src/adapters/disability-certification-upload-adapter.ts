import { disabilityCertificationPendingView } from './mp-fixture';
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
}

const visibleMaterialIds = new Set(disabilityCertificationPendingView.requiredMaterials.map((item) => item.id));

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
    stateText: '待上传'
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
        stateText: '待上传'
      };
    }

    const fileSize = typeof material.fileSize === 'number' ? `，大小：${Math.round(material.fileSize / 1024)}KB` : '';
    const uploadedAt = material.uploadedAt ? `上传时间：${material.uploadedAt}` : '上传时间待同步';

    return {
      id: item.id,
      label: item.label,
      description: `${material.fileName}${fileSize}。${uploadedAt}`,
      stateText: '已同步'
    };
  });
}
