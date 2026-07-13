import type { ProfileOverview } from '@/types/models';

export function getProfileOverview(): ProfileOverview {
  throw new Error('个人资料暂不可用');
}

export async function loadProfileOverviewWithCertificationStatus(): Promise<ProfileOverview> {
  return getProfileOverview();
}
