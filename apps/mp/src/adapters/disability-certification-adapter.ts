import {
  createMaterialAccessRequest,
  createMaterialAccessRequestByFileId,
  type SafeDisabilityCertificationMaterialView
} from './disability-certification-upload-adapter';
import {
  commitMiniappDisabilityCertificationMaterialUpload,
  deleteMiniappDisabilityCertificationMaterial,
  prepareMiniappDisabilityCertificationMaterialUpload,
  submitMiniappDisabilityCertification,
  fetchMiniappDisabilityCertification,
} from './miniapp-disability-certification-api';
import {
  createDisabilityCertificationReadFailureView,
  createDisabilityCertificationReadLoadingView,
} from './miniapp-disability-certification-mapper';

export type DisabilityCertificationStateActionFeedback =
  | { type: 'refresh' }
  | { type: 'toast'; title: string };

export type DisabilityCertificationMaterialActionFeedback =
  | { type: 'toast'; title: string }
  | { type: 'view-material'; fileId: string; request: { url: string; header: Record<string, string> } };

const secondaryStateActionToastById: Record<string, string> = {
  not_submitted: '请查看下方资料清单',
  pending_review: '材料摘要以平台同步为准',
  approved: '材料摘要以平台同步为准',
  rejected: '驳回说明以平台同步为准'
};

export function getDisabilityCertificationPendingView() {
  return createDisabilityCertificationReadLoadingView();
}

export async function loadDisabilityCertificationView() {
  return fetchMiniappDisabilityCertification();
}

export {
  commitMiniappDisabilityCertificationMaterialUpload,
  deleteMiniappDisabilityCertificationMaterial,
  prepareMiniappDisabilityCertificationMaterialUpload,
  submitMiniappDisabilityCertification,
};

export function getDisabilityCertificationReadFailureView() {
  return createDisabilityCertificationReadFailureView();
}

export function getDisabilityCertificationMaterialReadRequest(fileId: string) {
  return createMaterialAccessRequestByFileId(fileId);
}

export function getDisabilityCertificationStateActionFeedback(
  stateId: string,
  action: 'primary' | 'secondary',
  view = createDisabilityCertificationReadLoadingView()
): DisabilityCertificationStateActionFeedback {
  if (action === 'secondary') {
    return { type: 'toast', title: secondaryStateActionToastById[stateId] ?? '认证状态以平台同步为准' };
  }

  if (stateId === 'pending_review' || stateId === 'approved') {
    return { type: 'refresh' };
  }

  return {
    type: 'toast',
    title: stateId === 'rejected' ? view.resubmit?.message ?? '请按提示补充材料后再提交' : '材料暂不可用'
  };
}

export async function handleDisabilityCertificationMaterialAction(
  material: SafeDisabilityCertificationMaterialView
): Promise<DisabilityCertificationMaterialActionFeedback> {
  if (material.actionKind === 'view_material') {
    const request = createMaterialAccessRequest(material);

    return request && material.fileId
      ? { type: 'view-material', fileId: material.fileId, request }
      : { type: 'toast', title: '材料查看暂不可用' };
  }

  if (material.actionKind !== 'prepare_upload') {
    return { type: 'toast', title: material.actionUnavailableText };
  }

  return { type: 'toast', title: '认证资料暂不可提交，请稍后再试。' };
}
