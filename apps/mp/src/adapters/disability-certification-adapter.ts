import { disabilityCertificationPendingView } from './mp-fixture';
import {
  createDisabilityCertificationSubmitUnavailableResult,
  fetchMiniappDisabilityCertification,
  submitMiniappDisabilityCertification,
  type SubmitMiniappDisabilityCertificationRequestDto
} from './miniapp-disability-certification-api';

export function getDisabilityCertificationPendingView() {
  return disabilityCertificationPendingView;
}

export async function loadDisabilityCertificationView() {
  return fetchMiniappDisabilityCertification(disabilityCertificationPendingView);
}

export function submitDisabilityCertification(): Promise<ReturnType<typeof createDisabilityCertificationSubmitUnavailableResult>>;
export function submitDisabilityCertification(data: SubmitMiniappDisabilityCertificationRequestDto): Promise<Awaited<ReturnType<typeof submitMiniappDisabilityCertification>>>;
export async function submitDisabilityCertification(data?: SubmitMiniappDisabilityCertificationRequestDto) {
  if (!data) {
    return createDisabilityCertificationSubmitUnavailableResult();
  }

  return submitMiniappDisabilityCertification(data, disabilityCertificationPendingView);
}
