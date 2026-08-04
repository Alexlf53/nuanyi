import { disabilityCertificationMaterialRequirements } from './disability-certification-material-schema';
import { createMiniappMaterialAccessRequest, createMiniappMaterialAccessRequestByFileId, mapSyncedMaterialToCertificateMaterialView, type MiniappMaterialAccessRequest, type MiniappSafeMaterialView } from './disability-certification-material-view';
import { getMiniappSessionContext } from './miniapp-session';
import { MP_API_BASE_URL } from './mp-config';
import type { MiniappDisabilityCertificationMaterialDto } from './miniapp-disability-certification-api';

export type SafeDisabilityCertificationMaterialView = MiniappSafeMaterialView;

export function createPendingDisabilityCertificationMaterialViews(): SafeDisabilityCertificationMaterialView[] {
  return disabilityCertificationMaterialRequirements.map((item) => ({
    ...item,
    stateText: '待上传',
    availabilityText: '可上传',
    futureText: item.materialType === 'supplementary' ? '支持图片或 PDF，最多 5 份' : '仅支持图片，限 1 张',
    actionText: '选择材料',
    actionDisabled: false,
    actionUnavailableText: '请稍后再试',
    actionKind: 'prepare_upload' as const,
  }));
}

export function createSafeDisabilityCertificationMaterialViews(materials: MiniappDisabilityCertificationMaterialDto[] | undefined): SafeDisabilityCertificationMaterialView[] {
  return mapSyncedMaterialToCertificateMaterialView(disabilityCertificationMaterialRequirements, materials);
}

export function createMaterialAccessRequest(material: SafeDisabilityCertificationMaterialView): MiniappMaterialAccessRequest | undefined {
  const session = getMiniappSessionContext();
  return createMiniappMaterialAccessRequest(material, { baseUrl: MP_API_BASE_URL, miniappSessionUserId: session.userId });
}

export function createMaterialAccessRequestByFileId(fileId: string): MiniappMaterialAccessRequest {
  const session = getMiniappSessionContext();
  return createMiniappMaterialAccessRequestByFileId(fileId, { baseUrl: MP_API_BASE_URL, miniappSessionUserId: session.userId });
}
