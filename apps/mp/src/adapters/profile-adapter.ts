import {
  profileCommonActions,
  profileOverview,
  profileSettings,
} from './mp-fixture';
import { loadDisabilityCertificationView } from './disability-certification-adapter';
import type { ApplicationStatusTone, ProfileOverview } from '@/types/models';

function toProfileCertificationStatus(tone: ApplicationStatusTone) {
  return tone === 'success' ? 'success' : tone === 'error' ? 'error' : 'warning';
}

function mergeCertificationStatus(profile: ProfileOverview, certification: Awaited<ReturnType<typeof loadDisabilityCertificationView>>): ProfileOverview {
  const certificationTone = toProfileCertificationStatus(certification.status.tone);

  return {
    ...profile,
    disabilityAuthStatus: certification.status.label,
    disabilityAuthStatusTone: certificationTone,
    disabilityCertificationEntry: {
      ...profile.disabilityCertificationEntry,
      description: certification.status.description,
      pendingCopy: certification.pendingNotice.description,
      actionText: certification.status.key === 'not_submitted' ? '去认证' : '查看认证',
      statusTone: certificationTone
    }
  };
}

export function getProfileOverview() {
  return {
    profile: profileOverview,
    commonActions: profileCommonActions,
    settings: profileSettings
  };
}

type ProfileOverviewResult = ReturnType<typeof getProfileOverview>;

export async function loadProfileOverviewWithCertificationStatus(): Promise<ProfileOverviewResult> {
  const overview = getProfileOverview();

  try {
    return {
      ...overview,
      profile: mergeCertificationStatus(overview.profile, await loadDisabilityCertificationView())
    };
  } catch {
    const fallbackProfile: ProfileOverview = {
      ...overview.profile,
      disabilityAuthStatus: '去认证',
      disabilityAuthStatusTone: 'warning',
      disabilityCertificationEntry: {
        ...overview.profile.disabilityCertificationEntry,
        pendingCopy: '认证状态暂未同步，可进入认证页查看',
        actionText: '查看认证',
        statusTone: 'warning'
      }
    };

    return {
      ...overview,
      profile: fallbackProfile
    };
  }
}
