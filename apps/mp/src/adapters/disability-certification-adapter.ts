import { disabilityCertificationPendingView } from './mp-fixture';
import { fetchMiniappDisabilityCertification, submitMiniappDisabilityCertification } from './miniapp-disability-certification-api';

export function getDisabilityCertificationPendingView() {
  return disabilityCertificationPendingView;
}

export async function loadDisabilityCertificationView() {
  return fetchMiniappDisabilityCertification(disabilityCertificationPendingView);
}

export async function submitDisabilityCertification() {
  return submitMiniappDisabilityCertification();
}
