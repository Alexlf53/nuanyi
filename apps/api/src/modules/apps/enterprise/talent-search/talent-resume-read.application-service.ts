import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { EnterprisePublicTalentResumeDto, getMiniappDisabilityCertificationStatusMeta } from '@nuanyi/shared-kernel';

import { CandidateProfilePrismaRepository } from '../../../domain/applications/candidate-profile.prisma-repository';
import type { ResumeRecord } from '../../../domain/applications/resume-lead.contracts';
import { maskContactValue } from '../../resume-lead.mapper';

@Injectable()
export class TalentResumeReadApplicationService {
  constructor(@Inject(CandidateProfilePrismaRepository) private readonly candidateProfiles: CandidateProfilePrismaRepository) {}

  async get(candidateId: string, revealContacts = false): Promise<EnterprisePublicTalentResumeDto> {
    const candidate = await this.candidateProfiles.getEnterprisePublicTalentResume(candidateId);
    if (!candidate) {
      throw new NotFoundException('候选人不存在');
    }

    return toEnterprisePublicTalentResume(candidateId, candidate.resume, candidate.jobExpectations, candidate.avatarFileId, candidate.certificationStatus, revealContacts);
  }
}

function toEnterprisePublicTalentResume(candidateId: string, resume: ResumeRecord, jobExpectations: EnterprisePublicTalentResumeDto['jobExpectations'], avatarFileId?: string, certificationStatus?: string, revealContacts = false): EnterprisePublicTalentResumeDto {
  return {
    candidateId,
    candidateName: resume.basicInfo.name,
    ...(resume.basicInfo.mobile ? { resumeMobile: revealContacts ? resume.basicInfo.mobile : maskContactValue(resume.basicInfo.mobile) } : {}),
    ...(resume.basicInfo.wechat ? { wechat: revealContacts ? resume.basicInfo.wechat : maskContactValue(resume.basicInfo.wechat) } : {}),
    ...(resume.basicInfo.gender ? { gender: resume.basicInfo.gender } : {}),
    ...(resume.basicInfo.birthMonth ? { birthMonth: resume.basicInfo.birthMonth } : {}),
    ...(avatarFileId ? { avatarUrl: `/api/v1/materials/${encodeURIComponent(avatarFileId)}/enterprise` } : {}),
    jobExpectations,
    highestEducation: resume.basicInfo.highestEducation,
    workYears: resume.basicInfo.workYears,
    ...(certificationStatus
      ? { certificationStatus: getMiniappDisabilityCertificationStatusMeta(certificationStatus) }
      : {}),
    disabilityInfo: {
      disabilityType: resume.disabilityInfo.disabilityType,
      disabilityLevel: resume.disabilityInfo.disabilityLevel,
    },
    accessibilityTags: resume.accessibilityTags,
    skills: resume.experienceSummary.skills,
    educationExperiences: resume.experienceSummary.educationExperiences.map((item) => ({ ...item })),
    workExperiences: resume.experienceSummary.workExperiences.map((item) => {
      if (item.isCurrent) {
        return { ...item, endMonth: '至今' };
      }
      return { ...item };
    }),
  };
}
