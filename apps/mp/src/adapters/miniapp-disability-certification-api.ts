import {
  mapMiniappDisabilityCertificationResponse,
  type MiniappDisabilityCertificationResponse,
} from './miniapp-disability-certification-mapper';
import { createMiniappSessionHeader } from './miniapp-session';
import { mpRequest } from './mp-request';
import type { DisabilityCertificationPendingViewModel } from '@/types/models';
import type {
  CommitMiniappDisabilityCertificationMaterialUploadRequestDto,
  MiniappDisabilityCertificationCurrentDto,
  MiniappDisabilityCertificationSubmissionResultDto,
  MiniappDisabilityCertificationUploadPreparationDto,
  PrepareMiniappDisabilityCertificationUploadRequestDto,
  SubmitMiniappDisabilityCertificationRequestDto,
} from '@nuanyi/shared-kernel';

export {
  mapMiniappDisabilityCertificationResponse,
  type MiniappDisabilityCertificationCurrentDto,
  type MiniappDisabilityCertificationMaterialDto,
  type MiniappDisabilityCertificationResponse,
  type MiniappDisabilityCertificationStatus,
  type MiniappDisabilityCertificationStatusMetaDto,
  type MiniappDisabilityCertificationSubmissionResponse,
  type MiniappDisabilityCertificationSubmissionResultDto,
} from './miniapp-disability-certification-mapper';

const MINIAPP_DISABILITY_CERTIFICATION_CURRENT_PATH = '/api/v1/miniapp/disability-certification/current';
const MINIAPP_DISABILITY_CERTIFICATION_PATH = '/api/v1/miniapp/disability-certification';

interface MiniappApiResponse<T> {
  data?: T;
  success?: boolean;
}

function unwrap<T>(response: MiniappApiResponse<T>, title: string): T {
  if (response.data !== undefined) {
    return response.data;
  }
  throw new Error(title);
}

export async function fetchMiniappDisabilityCertification(): Promise<DisabilityCertificationPendingViewModel> {
  const response = await mpRequest<MiniappDisabilityCertificationResponse>({
    path: MINIAPP_DISABILITY_CERTIFICATION_CURRENT_PATH,
    auth: 'protected',
    header: createMiniappSessionHeader(),
    errorTitle: '认证信息加载失败'
  });

  return mapMiniappDisabilityCertificationResponse(response);
}

export async function prepareMiniappDisabilityCertificationMaterialUpload(data: PrepareMiniappDisabilityCertificationUploadRequestDto) {
  const response = await mpRequest<MiniappApiResponse<MiniappDisabilityCertificationUploadPreparationDto>>({
    path: `${MINIAPP_DISABILITY_CERTIFICATION_PATH}/upload-preparations`,
    auth: 'protected',
    method: 'POST',
    data,
    header: createMiniappSessionHeader(),
    errorTitle: '认证材料准备失败',
    preserveErrorMessage: true,
  });
  return unwrap(response, '认证材料准备失败');
}

export async function commitMiniappDisabilityCertificationMaterialUpload(data: CommitMiniappDisabilityCertificationMaterialUploadRequestDto) {
  const response = await mpRequest<MiniappApiResponse<MiniappDisabilityCertificationCurrentDto>>({
    path: `${MINIAPP_DISABILITY_CERTIFICATION_PATH}/materials`,
    auth: 'protected',
    method: 'POST',
    data,
    header: createMiniappSessionHeader(),
    errorTitle: '认证材料登记失败',
    preserveErrorMessage: true,
  });
  return mapMiniappDisabilityCertificationResponse(unwrap(response, '认证材料登记失败'));
}

export async function deleteMiniappDisabilityCertificationMaterial(materialId: string) {
  const response = await mpRequest<MiniappApiResponse<MiniappDisabilityCertificationCurrentDto>>({
    path: `${MINIAPP_DISABILITY_CERTIFICATION_PATH}/materials/${encodeURIComponent(materialId)}`,
    auth: 'protected',
    method: 'DELETE',
    header: createMiniappSessionHeader(),
    errorTitle: '认证材料删除失败',
    preserveErrorMessage: true,
  });
  return mapMiniappDisabilityCertificationResponse(unwrap(response, '认证材料删除失败'));
}

export async function submitMiniappDisabilityCertification(data: SubmitMiniappDisabilityCertificationRequestDto) {
  const response = await mpRequest<MiniappApiResponse<MiniappDisabilityCertificationSubmissionResultDto>>({
    path: `${MINIAPP_DISABILITY_CERTIFICATION_PATH}/submissions`,
    auth: 'protected',
    method: 'POST',
    data,
    header: createMiniappSessionHeader(),
    errorTitle: '认证提交失败',
    preserveErrorMessage: true,
  });
  return mapMiniappDisabilityCertificationResponse(unwrap(response, '认证提交失败').certification);
}
