import { disabilityCertificationPendingView } from './mp-fixture';
import { hasSubmittableDisabilityCertificationMaterials } from './disability-certification-upload-adapter';
import {
  createDisabilityCertificationSubmitUnavailableResult,
  fetchMiniappDisabilityCertification,
  submitMiniappDisabilityCertification,
  type SubmitMiniappDisabilityCertificationRequestDto
} from './miniapp-disability-certification-api';

export type DisabilityCertificationStateActionFeedback =
  | { type: 'refresh' }
  | { type: 'toast'; title: string };

const secondaryStateActionToastById: Record<string, string> = {
  not_submitted: '请查看下方资料清单',
  pending_review: '材料摘要以平台同步为准',
  approved: '材料摘要以平台同步为准',
  rejected: '驳回说明以平台同步为准'
};

export function getDisabilityCertificationPendingView() {
  return disabilityCertificationPendingView;
}

export async function loadDisabilityCertificationView() {
  return fetchMiniappDisabilityCertification(disabilityCertificationPendingView);
}

export function getDisabilityCertificationStateActionFeedback(
  stateId: string,
  action: 'primary' | 'secondary'
): DisabilityCertificationStateActionFeedback {
  if (action === 'secondary') {
    return { type: 'toast', title: secondaryStateActionToastById[stateId] ?? '认证状态以平台同步为准' };
  }

  if (stateId === 'pending_review' || stateId === 'approved') {
    return { type: 'refresh' };
  }

  return {
    type: 'toast',
    title: stateId === 'rejected' ? '重新提交等待材料上传功能开放' : '材料上传功能准备中'
  };
}

export function submitDisabilityCertification(): Promise<ReturnType<typeof createDisabilityCertificationSubmitUnavailableResult>>;
export function submitDisabilityCertification(data: SubmitMiniappDisabilityCertificationRequestDto): Promise<Awaited<ReturnType<typeof submitMiniappDisabilityCertification>>>;
export async function submitDisabilityCertification(data?: SubmitMiniappDisabilityCertificationRequestDto) {
  if (!hasSubmittableDisabilityCertificationMaterials(data)) {
    return createDisabilityCertificationSubmitUnavailableResult();
  }

  return submitMiniappDisabilityCertification(data, disabilityCertificationPendingView);
}
