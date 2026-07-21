import { disabilityCertificationMaterialRequirements } from './disability-certification-material-schema';
import {
  createMiniappMaterialAccessRequest,
  mapSyncedMaterialToCertificateMaterialView,
  type MiniappMaterialAccessRequest,
  type MiniappSafeMaterialView
} from './disability-certification-material-view';
import { getMiniappSessionContext } from './miniapp-session';
import { MP_API_BASE_URL } from './mp-config';
import type { MiniappDisabilityCertificationMaterialDto } from './miniapp-disability-certification-api';

export type SafeDisabilityCertificationMaterialView = MiniappSafeMaterialView;

const uploadUnavailableText = '认证资料暂不可提交，请稍后再试。';
export function createPendingDisabilityCertificationMaterialViews(): SafeDisabilityCertificationMaterialView[] {
  return disabilityCertificationMaterialRequirements.map((item) => ({
    ...item,
    stateText: '待上传',
    availabilityText: '暂不可上传',
    futureText: '当前没有可提交的材料上传契约',
    actionText: '暂不可上传',
    actionDisabled: true,
    actionUnavailableText: uploadUnavailableText,
    actionKind: 'unavailable' as const,
  }));
}

export function createSafeDisabilityCertificationMaterialViews(
  materials: MiniappDisabilityCertificationMaterialDto[] | undefined
): SafeDisabilityCertificationMaterialView[] {
  return mapSyncedMaterialToCertificateMaterialView(
    disabilityCertificationMaterialRequirements,
    materials,
  );
}

export function createMaterialAccessRequest(
  material: SafeDisabilityCertificationMaterialView
): MiniappMaterialAccessRequest | undefined {
  const session = getMiniappSessionContext();

  return createMiniappMaterialAccessRequest(material, {
    baseUrl: MP_API_BASE_URL,
    miniappSessionUserId: session.userId,
  });
}
