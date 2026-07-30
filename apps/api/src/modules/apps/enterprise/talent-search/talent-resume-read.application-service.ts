import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { EnterprisePublicTalentResumeDto } from '@nuanyi/shared-kernel';

import { CandidateProfilePrismaRepository } from '../../../domain/applications/candidate-profile.prisma-repository';
import type { ResumeRecord } from '../../../domain/applications/resume-lead.contracts';
import { PrismaService } from '../../../foundation/database/prisma.service';

@Injectable()
export class TalentResumeReadApplicationService {
  constructor(@Inject(CandidateProfilePrismaRepository) private readonly candidateProfiles: CandidateProfilePrismaRepository) {}

  async get(candidateId: string): Promise<EnterprisePublicTalentResumeDto> {
    const candidate = await this.candidateProfiles.get(candidateId);
    if (!candidate) {
      throw new NotFoundException('候选人不存在');
    }

    return toEnterprisePublicTalentResume(candidateId, candidate);
  }
}

function toEnterprisePublicTalentResume(candidateId: string, resume: ResumeRecord): EnterprisePublicTalentResumeDto {
  const expectation = resume.jobExpectations[0];
  return {
    candidateId,
    candidateName: resume.basicInfo.name,
    city: expectation?.cities[0],
    highestEducation: resume.basicInfo.highestEducation,
    workYears: resume.basicInfo.workYears,
    expectedPosition: expectation?.title,
    expectedCity: expectation?.cities[0],
    expectedSalary: expectation?.salaryExpectation,
    certificationStatus: resume.disabilityInfo.disabilityAuthStatus,
    disabilityInfo: {
      disabilityType: resume.disabilityInfo.disabilityType,
      disabilityLevel: resume.disabilityInfo.disabilityLevel,
      disabilityAuthStatus: resume.disabilityInfo.disabilityAuthStatus,
    },
    accessibilityTags: resume.accessibilityTags,
    skills: resume.experienceSummary.skills,
    educationSummary: resume.experienceSummary.educationExperiences.map((item) =>
      [item.school, item.degree, item.major].filter(Boolean).join(' / '),
    ),
    workSummary: resume.experienceSummary.workExperiences.map((item) =>
      [item.company, item.title].filter(Boolean).join(' / '),
    ),
  };
}
