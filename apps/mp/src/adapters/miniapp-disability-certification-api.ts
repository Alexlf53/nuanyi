import {
  mapMiniappDisabilityCertificationResponse,
  mapMiniappDisabilityCertificationSubmissionResponse,
  type MiniappDisabilityCertificationResponse,
  type MiniappDisabilityCertificationSubmissionResponse,
  type MiniappDisabilityCertificationUploadPreparationDto,
  type PrepareMiniappDisabilityCertificationUploadRequestDto,
  type SubmitMiniappDisabilityCertificationMaterialDto,
  type SubmitMiniappDisabilityCertificationRequestDto
} from './miniapp-disability-certification-mapper';
import { mapMiniappFileUploadPreparation, mapMiniappFileUploadResult, type MiniappFileUploadPreparation, type MiniappFileUploadResult } from './miniapp-file-upload';
import { createMiniappSessionHeader } from './miniapp-session';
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
  type MiniappDisabilityCertificationUploadPreparationDto,
  type PrepareMiniappDisabilityCertificationUploadRequestDto,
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
const MINIAPP_DISABILITY_CERTIFICATION_UPLOAD_PREPARATIONS_PATH = '/api/v1/miniapp/disability-certification/upload-preparations';

interface MiniappDisabilityCertificationUploadPreparationResponse {
  success?: boolean;
  data?: MiniappDisabilityCertificationUploadPreparationDto;
}

interface DevDisabilityMaterialUploadResponse {
  success?: boolean;
  data?: SubmitMiniappDisabilityCertificationMaterialDto & {
    mode?: 'dev';
    note?: string;
  };
}

export async function fetchMiniappDisabilityCertification(
  fallback: DisabilityCertificationPendingViewModel
): Promise<DisabilityCertificationPendingViewModel> {
  try {
    const response = await mpRequest<MiniappDisabilityCertificationResponse>({
      path: MINIAPP_DISABILITY_CERTIFICATION_CURRENT_PATH,
      header: createMiniappSessionHeader(),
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
        description: '当前网络或账号状态无法读取认证信息，请稍后重试。',
        sourceText: '暂未同步'
      },
      pendingNotice: {
        state: 'error',
        title: '认证信息暂时没有同步成功',
        description: '请检查网络或稍后再试；页面不会展示平台内部审核状态，也不会提交未上传材料。',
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
    header: createMiniappSessionHeader(),
    errorTitle: '认证资料提交失败'
  });

  return mapMiniappDisabilityCertificationSubmissionResponse(response, fallback);
}

export async function prepareMiniappDisabilityCertificationUpload(
  data: PrepareMiniappDisabilityCertificationUploadRequestDto
): Promise<MiniappDisabilityCertificationUploadPreparationDto> {
  const response = await mpRequest<MiniappDisabilityCertificationUploadPreparationResponse | MiniappDisabilityCertificationUploadPreparationDto>({
    path: MINIAPP_DISABILITY_CERTIFICATION_UPLOAD_PREPARATIONS_PATH,
    method: 'POST',
    data,
    header: createMiniappSessionHeader(),
    errorTitle: '材料准备失败'
  });

  return 'data' in response && response.data ? response.data : response as MiniappDisabilityCertificationUploadPreparationDto;
}

export async function prepareMiniappDisabilityCertificationFileUpload(
  data: PrepareMiniappDisabilityCertificationUploadRequestDto
): Promise<MiniappFileUploadPreparation> {
  const prepared = await prepareMiniappDisabilityCertificationUpload(data);

  return mapMiniappFileUploadPreparation({
    fileId: '',
    fileName: data.fileName,
    fileUrl: '',
    mimeType: data.mimeType ?? '',
    fileSize: data.fileSize ?? 0,
    uploadUrl: prepared.uploadUrl,
    uploadToken: prepared.uploadToken ?? '',
    headers: prepared.headers
  });
}

export async function uploadPreparedDisabilityCertificationMaterial(
  prepared: MiniappDisabilityCertificationUploadPreparationDto,
  data: PrepareMiniappDisabilityCertificationUploadRequestDto
): Promise<SubmitMiniappDisabilityCertificationMaterialDto> {
  const response = await mpRequest<DevDisabilityMaterialUploadResponse>({
    path: prepared.uploadUrl,
    method: prepared.uploadMethod,
    data: {
      mimeType: data.mimeType,
      fileSize: data.fileSize
    },
    header: {
      ...createMiniappSessionHeader(),
      ...prepared.headers
    },
    errorTitle: '材料准备失败'
  });

  if (!response.data?.fileName || !response.data.fileUrl) {
    throw new Error('材料准备失败');
  }

  return {
    fileName: response.data.fileName,
    fileUrl: response.data.fileUrl,
    mimeType: response.data.mimeType,
    fileSize: response.data.fileSize
  };
}

export async function uploadPreparedDisabilityCertificationFile(
  prepared: MiniappDisabilityCertificationUploadPreparationDto,
  data: PrepareMiniappDisabilityCertificationUploadRequestDto
): Promise<MiniappFileUploadResult> {
  const material = await uploadPreparedDisabilityCertificationMaterial(prepared, data);

  return mapMiniappFileUploadResult({
    fileId: material.materialId ?? '',
    fileName: material.fileName,
    fileUrl: material.fileUrl,
    mimeType: material.mimeType ?? '',
    fileSize: material.fileSize ?? 0,
    uploadUrl: prepared.uploadUrl,
    uploadToken: prepared.uploadToken ?? ''
  });
}

export function createDisabilityCertificationSubmitUnavailableResult(): DisabilityCertificationSubmitUnavailableResult {
  return {
    available: false,
    reason: 'material_upload_pending',
    message: '未上传材料，材料准备完成后可提交'
  };
}
