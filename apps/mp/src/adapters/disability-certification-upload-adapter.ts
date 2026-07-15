import { disabilityCertificationPendingView } from './mp-fixture';
import {
  createMiniappMaterialAccessRequest,
  mapSyncedMaterialToCertificateMaterialView,
  type MiniappMaterialAccessRequest,
  type MiniappSafeMaterialView
} from './disability-certification-material-view';
import { getMiniappSessionContext } from './miniapp-session';
import { MP_API_BASE_URL } from './mp-config';
import type {
  MiniappDisabilityCertificationMaterialDto,
  SubmitMiniappDisabilityCertificationMaterialDto,
  SubmitMiniappDisabilityCertificationRequestDto
} from './miniapp-disability-certification-api';

export type SafeDisabilityCertificationMaterialView = MiniappSafeMaterialView;

const uploadUnavailableText = '认证资料暂不可提交，请稍后再试。';
const uploadPendingAvailabilityText = '暂不可上传';
const uploadPendingFutureText = '当前无法提交新的认证材料';

export function isDisabilityCertificationMaterialUploadEnabled() {
  return false;
}

function createUploadActionState() {
  return {
    availabilityText: uploadPendingAvailabilityText,
    futureText: uploadPendingFutureText,
    actionText: '暂不可上传',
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
  return mapSyncedMaterialToCertificateMaterialView(
    disabilityCertificationPendingView.requiredMaterials,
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
