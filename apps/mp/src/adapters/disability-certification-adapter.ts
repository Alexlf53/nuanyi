import { disabilityCertificationPendingView } from './mp-fixture';
import {
  createMaterialAccessRequest,
  hasSubmittableDisabilityCertificationMaterials,
  type SafeDisabilityCertificationMaterialView
} from './disability-certification-upload-adapter';
import { prepareDisabilityCertificationMaterialUpload } from './disability-certification-upload-flow';
import {
  createDisabilityCertificationSubmitUnavailableResult,
  fetchMiniappDisabilityCertification,
  submitMiniappDisabilityCertification,
  type SubmitMiniappDisabilityCertificationRequestDto
} from './miniapp-disability-certification-api';
import type { DisabilityCertificationPendingViewModel } from '@/types/models';

export type DisabilityCertificationStateActionFeedback =
  | { type: 'refresh' }
  | { type: 'toast'; title: string };

export type DisabilityCertificationMaterialActionFeedback =
  | { type: 'toast'; title: string }
  | { type: 'material-prepared'; title: string; material: SubmitMiniappDisabilityCertificationRequestDto['materials'][number]; view: SafeDisabilityCertificationMaterialView }
  | { type: 'view-material'; request: { url: string; header: Record<string, string> } };

const secondaryStateActionToastById: Record<string, string> = {
  not_submitted: '请查看下方资料清单',
  pending_review: '材料摘要以平台同步为准',
  approved: '材料摘要以平台同步为准',
  rejected: '驳回说明以平台同步为准'
};

export function getDisabilityCertificationPendingView() {
  return disabilityCertificationPendingView;
}

export function getDisabilityCertificationSubmissionFailureView(
  view: DisabilityCertificationPendingViewModel
): DisabilityCertificationPendingViewModel {
  return {
    ...view,
    pendingNotice: {
      state: 'error',
      title: '认证资料提交失败',
      description: '当前网络或服务状态不稳定，认证资料暂未提交，请稍后重试。',
      actionText: '重试'
    },
    actionDisabled: true,
    submitUnavailableText: '暂不可提交'
  };
}

export async function loadDisabilityCertificationView() {
  return fetchMiniappDisabilityCertification(disabilityCertificationPendingView);
}

export function getDisabilityCertificationStateActionFeedback(
  stateId: string,
  action: 'primary' | 'secondary',
  view = disabilityCertificationPendingView
): DisabilityCertificationStateActionFeedback {
  if (action === 'secondary') {
    return { type: 'toast', title: secondaryStateActionToastById[stateId] ?? '认证状态以平台同步为准' };
  }

  if (stateId === 'pending_review' || stateId === 'approved') {
    return { type: 'refresh' };
  }

  return {
    type: 'toast',
    title: stateId === 'rejected' ? view.resubmit?.message ?? '请按提示补充材料后再提交' : '材料上传准备中'
  };
}

export async function handleDisabilityCertificationMaterialAction(
  material: SafeDisabilityCertificationMaterialView
): Promise<DisabilityCertificationMaterialActionFeedback> {
  if (material.actionKind === 'view_material') {
    const request = createMaterialAccessRequest(material);

    return request ? { type: 'view-material', request } : { type: 'toast', title: '材料查看暂不可用' };
  }

  if (material.actionKind !== 'prepare_upload') {
    return { type: 'toast', title: material.actionUnavailableText };
  }

  try {
    const prepared = await prepareDisabilityCertificationMaterialUpload(material);

    return {
      type: 'material-prepared',
      title: '材料已准备，请确认后提交',
      material: prepared.material,
      view: prepared.view
    };
  } catch (error) {
    return {
      type: 'toast',
      title: error instanceof Error ? error.message : material.actionUnavailableText
    };
  }
}

export function submitDisabilityCertification(): Promise<ReturnType<typeof createDisabilityCertificationSubmitUnavailableResult>>;
export function submitDisabilityCertification(data: SubmitMiniappDisabilityCertificationRequestDto): Promise<Awaited<ReturnType<typeof submitMiniappDisabilityCertification>>>;
export async function submitDisabilityCertification(data?: SubmitMiniappDisabilityCertificationRequestDto) {
  if (!hasSubmittableDisabilityCertificationMaterials(data)) {
    return createDisabilityCertificationSubmitUnavailableResult();
  }

  return submitMiniappDisabilityCertification(data, disabilityCertificationPendingView);
}
