import { loadDisabilityCertificationView } from './disability-certification-adapter';
import { fetchMiniappCurrentResume } from './miniapp-resume-api';
import { loadMiniappProfileAvatarImage } from './miniapp-profile-avatar-api';
import type { DisabilityCertificationPendingViewModel, ProfileOverview, ResumeCenterViewModel } from '@/types/models';

export interface ProfileOverviewLoadResult {
  profile: ProfileOverview;
  avatarUrl?: Promise<string | undefined>;
  certification: Promise<DisabilityCertificationPendingViewModel>;
}

function createProfileOverview(resume: ResumeCenterViewModel): ProfileOverview {
  const name = resume.basicInfo.name;

  return {
    id: resume.userId,
    name,
    disabilityType: resume.disabilityInfo.disabilityType === '残疾类别待补充' ? undefined : resume.disabilityInfo.disabilityType,
    disabilityLevel: resume.disabilityInfo.disabilityLevel === '等级待补充' ? undefined : resume.disabilityInfo.disabilityLevel,
    avatarText: name.slice(0, 1) || '我',
    realNameAuthStatus: '实名状态待同步',
    realNameAuthStatusTone: 'muted',
    disabilityAuthStatus: '认证状态待同步',
    disabilityAuthStatusTone: 'warning',
    disabilityCertificationEntry: {
      title: '残障认证',
      description: '认证状态以平台审核结果为准。',
      pendingCopy: '认证状态暂未同步，可进入认证页查看',
      actionText: '查看认证',
      statusTone: 'warning',
      target: { type: 'disabilityCertification' }
    },
    resumeCompleteness: resume.completion.score,
    largeTextEnabled: false
  };
}

export function mergeCertificationStatus(
  profile: ProfileOverview,
  certification: DisabilityCertificationPendingViewModel,
): ProfileOverview {
  const certificationTone = certification.status.tone;

  return {
    ...profile,
    disabilityAuthStatus: certification.status.label,
    disabilityAuthStatusTone: certificationTone,
    disabilityCertificationEntry: {
      ...profile.disabilityCertificationEntry,
      description: certification.pendingNotice.state === 'error' ? '' : certification.status.description,
      pendingCopy: certification.pendingNotice.state === 'error' ? '' : certification.status.description,
      actionText: certification.status.key === 'not_submitted' ? '去认证' : '查看认证',
      statusTone: certificationTone
    }
  };
}

export async function getProfileOverview(): Promise<ProfileOverview> {
  const resume = await fetchMiniappCurrentResume();

  if (!resume) {
    throw new Error('个人资料暂不可用');
  }

  return createProfileOverview(resume);
}

export async function loadProfileOverviewWithCertificationStatus(): Promise<ProfileOverviewLoadResult> {
  const resume = await fetchMiniappCurrentResume();
  if (!resume) {
    throw new Error('个人资料暂不可用');
  }

  const avatarUrl = resume.avatar ? loadMiniappProfileAvatarImage(resume.avatar) : undefined;

  return {
    profile: createProfileOverview(resume),
    avatarUrl,
    certification: loadDisabilityCertificationView()
  };
}
