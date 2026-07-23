import {
  mapMiniappDisabilityCertificationResponse,
  type MiniappDisabilityCertificationResponse,
} from './miniapp-disability-certification-mapper';
import { createMiniappSessionHeader } from './miniapp-session';
import { mpRequest } from './mp-request';
import type { DisabilityCertificationPendingViewModel } from '@/types/models';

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

export async function fetchMiniappDisabilityCertification(): Promise<DisabilityCertificationPendingViewModel> {
  const response = await mpRequest<MiniappDisabilityCertificationResponse>({
    path: MINIAPP_DISABILITY_CERTIFICATION_CURRENT_PATH,
    auth: 'protected',
    header: createMiniappSessionHeader(),
    errorTitle: '认证信息加载失败'
  });

  return mapMiniappDisabilityCertificationResponse(response);
}
