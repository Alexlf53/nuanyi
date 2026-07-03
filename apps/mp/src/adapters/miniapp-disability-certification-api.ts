import { mapMiniappDisabilityCertificationResponse } from './miniapp-disability-certification-mapper';
import type { DisabilityCertificationPendingViewModel } from '@/types/models';

export {
  mapMiniappDisabilityCertificationResponse,
  type MiniappDisabilityCertificationDto,
  type MiniappDisabilityCertificationMaterialDto,
  type MiniappDisabilityCertificationResponse,
  type MiniappDisabilityCertificationStatus
} from './miniapp-disability-certification-mapper';

export interface DisabilityCertificationApiUnavailableResult {
  available: false;
  reason: 'contract_pending';
  message: string;
}

export async function fetchMiniappDisabilityCertification(
  fallback: DisabilityCertificationPendingViewModel
): Promise<DisabilityCertificationPendingViewModel> {
  return mapMiniappDisabilityCertificationResponse({ success: true, data: { status: 'contract_pending' } }, fallback);
}

export async function submitMiniappDisabilityCertification(): Promise<DisabilityCertificationApiUnavailableResult> {
  return {
    available: false,
    reason: 'contract_pending',
    message: '认证资料提交待平台接口接入'
  };
}
