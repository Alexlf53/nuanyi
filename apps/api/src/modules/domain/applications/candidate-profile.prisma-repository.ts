import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../foundation/database/prisma.service';
import { AuditStatus } from '@nuanyi/shared-kernel';
import { ResumeRecord } from './resume-lead.contracts';
import { parseCandidateProfileResume, toCandidateProfileResumeJson } from './candidate-profile-resume.parser';
import { MiniappJobExpectationPrismaRepository } from './miniapp-job-expectation.prisma-repository';
import { DisabilityCertificationAuditType } from '../disability-certification/disability-certification.contracts';
import type { EnterprisePublicTalentResumeExpectationDto } from '@nuanyi/shared-kernel';

export interface RuntimeCandidateApplicationEligibility {
  resume: ResumeRecord | null;
  hasApprovedDisabilityCertification: boolean;
}

export interface EnterprisePublicTalentResumeRead {
  resume: ResumeRecord;
  jobExpectations: EnterprisePublicTalentResumeExpectationDto[];
  registeredMobile?: string;
  avatarFileId?: string;
  certificationStatus?: string;
}

@Injectable()
export class CandidateProfilePrismaRepository {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(MiniappJobExpectationPrismaRepository) private readonly jobExpectations: MiniappJobExpectationPrismaRepository,
  ) {}

  async get(userId: string): Promise<ResumeRecord | null> {
    const row = await this.prisma.candidateProfile.findUnique({ where: { userId } });
    return row
      ? parseCandidateProfileResume(row.resume, row.personalAdvantage)
      : null;
  }

  async getEnterprisePublicTalentResume(userId: string): Promise<EnterprisePublicTalentResumeRead | null> {
    const row = await this.prisma.candidateProfile.findUnique({ where: { userId } });
    if (!row) {
      return null;
    }

    const [avatar, certification, jobExpectations, account] = await Promise.all([
      this.prisma.file.findFirst({
      where: { ownerType: 'user', ownerId: userId, purpose: 'profile_avatar' },
      orderBy: { createdAt: 'desc' },
      select: { id: true },
      }),
      this.prisma.disabilityCertificationApplication.findFirst({
        where: { userId, auditType: DisabilityCertificationAuditType },
        orderBy: { latestUpdatedAt: 'desc' },
        select: { status: true },
      }),
      this.jobExpectations.listForEnterprisePublicResume(userId),
      this.prisma.authAccount.findFirst({
        where: { surface: 'miniapp', userId, phone: { not: '' } },
        orderBy: { createdAt: 'asc' },
        select: { phone: true },
      }),
    ]);
    const content = avatar
      ? await this.prisma.materialContent.findUnique({ where: { fileId: avatar.id }, select: { fileId: true } })
      : null;

    return {
      resume: parseCandidateProfileResume(row.resume, row.personalAdvantage),
      jobExpectations,
      ...(account ? { registeredMobile: account.phone } : {}),
      ...(content ? { avatarFileId: content.fileId } : {}),
      ...(certification ? { certificationStatus: certification.status } : {}),
    };
  }

  async save(resume: ResumeRecord): Promise<ResumeRecord> {
    const { personalAdvantage, ...resumePayload } = resume;
    const row = await this.prisma.candidateProfile.upsert({
      where: { userId: resume.userId },
      create: { userId: resume.userId, resume: toCandidateProfileResumeJson(resume), personalAdvantage: personalAdvantage ?? null },
      update: { resume: toCandidateProfileResumeJson(resume), personalAdvantage: personalAdvantage ?? null },
    });
    return parseCandidateProfileResume(row.resume, row.personalAdvantage);
  }

  async getApplicationEligibility(userId: string): Promise<RuntimeCandidateApplicationEligibility> {
    const [resume, certification] = await Promise.all([
      this.get(userId),
      this.prisma.disabilityCertificationApplication.findFirst({
        where: { userId, status: AuditStatus.Approved },
        orderBy: { latestUpdatedAt: 'desc' },
        select: { id: true },
      }),
    ]);

    return { resume, hasApprovedDisabilityCertification: Boolean(certification) };
  }
}
