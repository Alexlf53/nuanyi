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

function hasSubmittableMaterials(
  data: SubmitMiniappDisabilityCertificationRequestDto | undefined
): data is SubmitMiniappDisabilityCertificationRequestDto {
  return (data?.materials ?? []).some((material) => Boolean(material.fileName && material.fileUrl));
}

export function submitDisabilityCertification(): Promise<ReturnType<typeof createDisabilityCertificationSubmitUnavailableResult>>;
export function submitDisabilityCertification(data: SubmitMiniappDisabilityCertificationRequestDto): Promise<Awaited<ReturnType<typeof submitMiniappDisabilityCertification>>>;
export async function submitDisabilityCertification(data?: SubmitMiniappDisabilityCertificationRequestDto) {
  if (!hasSubmittableMaterials(data)) {
    return createDisabilityCertificationSubmitUnavailableResult();
  }

  return submitMiniappDisabilityCertification(data, disabilityCertificationPendingView);
}
