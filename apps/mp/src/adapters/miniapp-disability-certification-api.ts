import {
  mapMiniappDisabilityCertificationResponse,
  mapMiniappDisabilityCertificationSubmissionResponse,
  type MiniappDisabilityCertificationResponse,
  type MiniappDisabilityCertificationSubmissionResponse,
  type SubmitMiniappDisabilityCertificationRequestDto
} from './miniapp-disability-certification-mapper';
import { MP_MINIAPP_SESSION_USER_ID } from './mp-config';
import { mpRequest } from './mp-request';
import type { DisabilityCertificationPendingViewModel } from '@/types/models';

export {
  mapMiniappDisabilityCertificationResponse,
  mapMiniappDisabilityCertificationSubmissionResponse,
  type MiniappDisabilityCertificationCurrentDto,
  type MiniappDisabilityCertificationMaterialDto,
  type MiniappDisabilityCertificationResponse,
  type MiniappDisabilityCertificationStatus,
  type MiniappDisabilityCertificationStatusMetaDto,
  type MiniappDisabilityCertificationSubmissionResponse,
  type MiniappDisabilityCertificationSubmissionResultDto,
  type SubmitMiniappDisabilityCertificationMaterialDto,
  type SubmitMiniappDisabilityCertificationRequestDto
} from './miniapp-disability-certification-mapper';

export interface DisabilityCertificationSubmitUnavailableResult {
  available: false;
  reason: 'material_upload_pending';
  message: string;
}

const MINIAPP_DISABILITY_CERTIFICATION_CURRENT_PATH = '/api/v1/miniapp/disability-certification/current';
const MINIAPP_DISABILITY_CERTIFICATION_SUBMISSIONS_PATH = '/api/v1/miniapp/disability-certification/submissions';
const MINIAPP_SESSION_HEADER = {
  'x-miniapp-session-user-id': MP_MINIAPP_SESSION_USER_ID
};

export async function fetchMiniappDisabilityCertification(
  fallback: DisabilityCertificationPendingViewModel
): Promise<DisabilityCertificationPendingViewModel> {
  try {
    const response = await mpRequest<MiniappDisabilityCertificationResponse>({
      path: MINIAPP_DISABILITY_CERTIFICATION_CURRENT_PATH,
      header: MINIAPP_SESSION_HEADER,
      errorTitle: '认证信息加载失败'
    });

    return mapMiniappDisabilityCertificationResponse(response, fallback);
  } catch {
    return {
      ...fallback,
      status: {
        key: 'not_submitted',
        label: '暂未同步',
        tone: 'warning',
        description: '当前网络或登录态无法读取认证信息，请稍后重试。',
        sourceText: 'API 降级'
      },
      pendingNotice: {
        state: 'error',
        title: '认证信息暂时没有同步成功',
        description: '请检查网络或稍后再试；页面不会展示平台内部审核状态，也不会提交本地占位材料。',
        actionText: '重试'
      },
      actionDisabled: true,
      submitUnavailableText: '暂不可提交'
    };
  }
}

export async function submitMiniappDisabilityCertification(
  data: SubmitMiniappDisabilityCertificationRequestDto,
  fallback: DisabilityCertificationPendingViewModel
): Promise<DisabilityCertificationPendingViewModel> {
  const response = await mpRequest<MiniappDisabilityCertificationSubmissionResponse>({
    path: MINIAPP_DISABILITY_CERTIFICATION_SUBMISSIONS_PATH,
    method: 'POST',
    data,
    header: MINIAPP_SESSION_HEADER,
    errorTitle: '认证资料提交失败'
  });

  return mapMiniappDisabilityCertificationSubmissionResponse(response, fallback);
}

export function createDisabilityCertificationSubmitUnavailableResult(): DisabilityCertificationSubmitUnavailableResult {
  return {
    available: false,
    reason: 'material_upload_pending',
    message: '未上传材料，材料上传能力接入后可提交'
  };
}
