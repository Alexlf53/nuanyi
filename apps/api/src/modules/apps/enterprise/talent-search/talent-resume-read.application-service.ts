import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { EnterprisePublicTalentResumeDto, getMiniappDisabilityCertificationStatusMeta } from '@nuanyi/shared-kernel';

import { CandidateProfilePrismaRepository } from '../../../domain/applications/candidate-profile.prisma-repository';
import type { ResumeRecord } from '../../../domain/applications/resume-lead.contracts';

@Injectable()
export class TalentResumeReadApplicationService {
  constructor(@Inject(CandidateProfilePrismaRepository) private readonly candidateProfiles: CandidateProfilePrismaRepository) {}

  async get(candidateId: string): Promise<EnterprisePublicTalentResumeDto> {
    const candidate = await this.candidateProfiles.getEnterprisePublicTalentResume(candidateId);
    if (!candidate) {
      throw new NotFoundException('候选人不存在');
    }

    return toEnterprisePublicTalentResume(candidateId, candidate.resume, candidate.avatarFileId, candidate.certificationStatus);
  }
}

function toEnterprisePublicTalentResume(candidateId: string, resume: ResumeRecord, avatarFileId?: string, certificationStatus?: string): EnterprisePublicTalentResumeDto {
  return {
    candidateId,
    candidateName: resume.basicInfo.name,
    ...(avatarFileId ? { avatarUrl: `/api/v1/materials/${encodeURIComponent(avatarFileId)}/enterprise` } : {}),
    jobExpectations: resume.jobExpectations.map((expectation) => ({ ...expectation })),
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
      if (!item.endMonth) {
        throw new Error('公开简历工作经历缺少结束月份');
      }
      return { ...item, endMonth: item.endMonth };
    }),
  };
}
