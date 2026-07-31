import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../foundation/database/prisma.service';
import { AuditStatus } from '@nuanyi/shared-kernel';
import { ResumeRecord } from './resume-lead.contracts';
import { parseCandidateProfileResume, toCandidateProfileResumeJson } from './candidate-profile-resume.parser';

export interface RuntimeCandidateApplicationEligibility {
  resume: ResumeRecord | null;
  hasApprovedDisabilityCertification: boolean;
}

export interface EnterprisePublicTalentResumeRead {
  resume: ResumeRecord;
  avatarFileId?: string;
  certificationStatus?: string;
}

@Injectable()
export class CandidateProfilePrismaRepository {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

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

    const avatar = await this.prisma.file.findFirst({
      where: { ownerType: 'user', ownerId: userId, purpose: 'profile_avatar' },
      orderBy: { createdAt: 'desc' },
      select: { id: true },
    });
    const content = avatar
      ? await this.prisma.materialContent.findUnique({ where: { fileId: avatar.id }, select: { fileId: true } })
      : null;
    const certification = await this.prisma.disabilityCertificationApplication.findFirst({
      where: { userId, auditType: 'disability_certification' },
      orderBy: { latestUpdatedAt: 'desc' },
      select: { status: true },
    });

    return {
      resume: parseCandidateProfileResume(row.resume, row.personalAdvantage),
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
