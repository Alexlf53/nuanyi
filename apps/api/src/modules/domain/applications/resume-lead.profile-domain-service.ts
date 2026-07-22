import { AuditLogWriterPort } from '../../foundation/audit-log/audit-log-writer';
import { CandidateProfilePrismaRepository } from './candidate-profile.prisma-repository';
import {
  CandidateScope,
  ResumeLeadRepositoryPort,
  ResumeRecord,
  SaveResumeAttachmentInput,
  SaveResumeInput,
} from './resume-lead.contracts';
import { ResumeLeadPrismaWriteRepositoryPort } from './resume-lead.prisma-write-repository';

type CurrentAddressInput = NonNullable<ResumeRecord['currentAddress']>;

export class ResumeLeadProfileDomainService {
  constructor(
    private readonly repository: ResumeLeadRepositoryPort,
    private readonly writeRepository: ResumeLeadPrismaWriteRepositoryPort | null,
    private readonly candidateProfiles: CandidateProfilePrismaRepository | null,
    private readonly auditLogWriter?: AuditLogWriterPort,
  ) {}

  listJobExpectations(scope: CandidateScope) {
    const resume = this.getCurrentResume(scope);
    return resume.jobExpectations.map((item, index) => ({ ...item, isCurrent: index === 0 }));
  }

  async createJobExpectation(
    scope: CandidateScope,
    input: { title: string; cities: string[]; salaryExpectation?: string; industries?: string[] },
  ) {
    const resume = this.getCurrentResume(scope);
    if (resume.jobExpectations.length >= 3) {
      throw new Error('求职期望最多 3 条');
    }
    const next = {
      expectationId: `expectation-${Date.now()}`,
      title: input.title,
      cities: input.cities,
      salaryExpectation: input.salaryExpectation,
      industries: input.industries,
    };
    const saved = this.saveCurrentResume(scope, {
      jobExpectations: [...resume.jobExpectations, next],
    });
    await this.writeAudit(saved.userId, 'job-expectation:create');
    return saved.jobExpectations.map((item, index) => ({ ...item, isCurrent: index === 0 }));
  }

  async updateJobExpectation(
    scope: CandidateScope,
    expectationId: string,
    input: { title: string; cities: string[]; salaryExpectation?: string; industries?: string[] },
  ) {
    const resume = this.getCurrentResume(scope);
    const jobExpectations = resume.jobExpectations.map((item) =>
      item.expectationId === expectationId ? { ...item, ...input } : item,
    );
    const saved = this.saveCurrentResume(scope, { jobExpectations });
    await this.writeAudit(saved.userId, 'job-expectation:update');
    return saved.jobExpectations.map((item, index) => ({ ...item, isCurrent: index === 0 }));
  }

  async deleteJobExpectation(scope: CandidateScope, expectationId: string) {
    const resume = this.getCurrentResume(scope);
    if (resume.jobExpectations.length <= 1) {
      throw new Error('至少保留 1 条求职期望');
    }
    const next = resume.jobExpectations.filter((item) => item.expectationId !== expectationId);
    const saved = this.saveCurrentResume(scope, { jobExpectations: next });
    await this.writeAudit(saved.userId, 'job-expectation:delete');
    return saved.jobExpectations.map((item, index) => ({ ...item, isCurrent: index === 0 }));
  }

  async setCurrentJobExpectation(scope: CandidateScope, expectationId: string) {
    const resume = this.getCurrentResume(scope);
    const current = resume.jobExpectations.find((item) => item.expectationId === expectationId);
    if (!current) {
      throw new Error('求职期望不存在');
    }
    const next = [current, ...resume.jobExpectations.filter((item) => item.expectationId !== expectationId)];
    const saved = this.saveCurrentResume(scope, { jobExpectations: next });
    await this.writeAudit(saved.userId, 'job-expectation:current');
    return saved.jobExpectations.map((item, index) => ({ ...item, isCurrent: index === 0 }));
  }

  async getCurrentAddress(scope: CandidateScope) {
    const userId = this.requireUserScope(scope);
    const persisted = await this.candidateProfiles?.get(userId);
    if (persisted?.currentAddress) {
      return persisted.currentAddress;
    }
    const resume = this.getCurrentResume(scope);
    return resume.currentAddress ?? null;
  }

  async saveCurrentAddress(scope: CandidateScope, input: CurrentAddressInput) {
    const userId = this.requireUserScope(scope);
    const resume = await this.candidateProfiles?.get(userId) ?? this.getCurrentResume(scope);
    const saved = this.repository.saveResume({
      ...resume,
      currentAddress: input,
      updatedAt: new Date().toISOString(),
    });
    await this.candidateProfiles?.save(saved);
    await this.writeAudit(saved.userId, 'address:update');
    return saved.currentAddress!;
  }

  getCurrentResume(scope: CandidateScope): ResumeRecord {
    const userId = this.requireUserScope(scope);
    const existing = this.repository.getResumeByUserId(userId);

    return existing ?? this.repository.saveResume(createEmptyResume(userId));
  }

  async getCurrentResumeRuntime(scope: CandidateScope): Promise<ResumeRecord> {
    const userId = this.requireUserScope(scope);
    return await this.candidateProfiles?.get(userId) ?? this.getCurrentResume(scope);
  }

  saveCurrentResume(scope: CandidateScope, input: SaveResumeInput): ResumeRecord {
    const current = this.getCurrentResume(scope);
    return this.saveResume(current, input);
  }

  async saveCurrentResumeRuntime(scope: CandidateScope, input: SaveResumeInput): Promise<ResumeRecord> {
    const current = await this.getCurrentResumeRuntime(scope);
    const saved = this.saveResume(current, input);
    await this.candidateProfiles?.save(saved);
    return saved;
  }

  private saveResume(current: ResumeRecord, input: SaveResumeInput): ResumeRecord {
    const updated: ResumeRecord = {
      ...current,
      basicInfo: {
        ...current.basicInfo,
        ...input.basicInfo,
      },
      disabilityInfo: {
        ...current.disabilityInfo,
        ...input.disabilityInfo,
      },
      jobExpectations: input.jobExpectations ?? current.jobExpectations,
      experienceSummary: {
        educationExperiences: input.educationExperiences ?? current.experienceSummary.educationExperiences,
        workExperiences: input.workExperiences ?? current.experienceSummary.workExperiences,
        skills: input.skills ?? current.experienceSummary.skills,
      },
      personalAdvantage: input.personalAdvantage === undefined ? current.personalAdvantage : input.personalAdvantage,
      accessibilityTags: input.accessibilityTags ?? current.accessibilityTags,
      updatedAt: new Date().toISOString(),
    };
    const completeness = calculateCompleteness(updated);

    return this.repository.saveResume({
      ...updated,
      completenessScore: completeness.score,
      missingRequiredFields: completeness.missingRequiredFields,
    });
  }

  async saveCurrentResumeAttachment(scope: CandidateScope, input: SaveResumeAttachmentInput): Promise<ResumeRecord> {
    const userId = this.requireUserScope(scope);
    const previous = this.repository.getResumeByUserId(userId);
    const resume = this.repository.saveResumeAttachment(userId, input);
    const attachment = resume.attachments[0];
    try {
      if (attachment && this.writeRepository?.saveResumeAttachment) {
        await this.writeRepository.saveResumeAttachment({
          attachmentId: attachment.attachmentId,
          resumeId: resume.resumeId,
          userId,
          fileName: attachment.fileName,
          fileType: attachment.fileType,
          fileSize: attachment.fileSize,
          fileUrl: input.fileUrl,
          uploadToken: input.uploadToken,
          uploadedAt: attachment.uploadedAt,
        });
      }
    } catch (error) {
      if (previous) this.repository.saveResume(previous);
      throw error;
    }
    return resume;
  }

  private requireUserScope(scope: CandidateScope): string {
    const userId = scope.userId?.trim();
    if (!userId) {
      throw new Error('Candidate scope is required');
    }
    return userId;
  }

  private async writeAudit(userId: string, action: string) {
    await this.auditLogWriter?.write({
      category: 'leadWriteActions',
      actorKind: 'miniapp',
      resourceKind: 'application',
      action: 'update',
      outcome: 'accepted',
      correlationId: `${userId}:${action}`,
    });
  }
}

function createEmptyResume(userId: string): ResumeRecord {
  const now = new Date().toISOString();

  return {
    resumeId: `resume-${userId}`,
    userId,
    basicInfo: {},
    disabilityInfo: {},
    jobExpectations: [],
    experienceSummary: {
      educationExperiences: [],
      workExperiences: [],
      skills: [],
    },
    accessibilityTags: [],
    attachments: [],
    completenessScore: 0,
    missingRequiredFields: ['name', 'mobile', 'jobExpectations', 'workCity', 'disabilityInfo', 'workExperienceOrEducation'],
    updatedAt: now,
  };
}

function calculateCompleteness(resume: ResumeRecord): { score: number; missingRequiredFields: string[] } {
  const missingRequiredFields = [
    resume.basicInfo.name ? null : 'name',
    resume.basicInfo.mobile ? null : 'mobile',
    resume.jobExpectations.length > 0 ? null : 'jobExpectations',
    resume.jobExpectations.some((expectation) => expectation.cities.length > 0) ? null : 'workCity',
    resume.disabilityInfo.disabilityType && resume.disabilityInfo.disabilityAuthStatus ? null : 'disabilityInfo',
    resume.experienceSummary.educationExperiences.length > 0 || resume.experienceSummary.workExperiences.length > 0
      ? null
      : 'workExperienceOrEducation',
  ].filter((item): item is string => Boolean(item));

  return {
    missingRequiredFields,
    score: Math.round(((6 - missingRequiredFields.length) / 6) * 100),
  };
}
