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

const uploadUnavailableText = '请稍后再试';
const uploadPendingAvailabilityText = '可准备材料';
const uploadPendingFutureText = '准备后仍需确认提交';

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
  return mapSyncedMaterialToCertificateMaterialView(
    disabilityCertificationPendingView.requiredMaterials,
    materials?.[0],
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
