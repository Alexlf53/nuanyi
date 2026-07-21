import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../foundation/database/prisma.service';
import { AuditStatus } from '@nuanyi/shared-kernel';
import { ResumeRecord } from './resume-lead.contracts';

export interface RuntimeCandidateApplicationEligibility {
  resume: ResumeRecord | null;
  hasApprovedDisabilityCertification: boolean;
}

@Injectable()
export class CandidateProfilePrismaRepository {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async get(userId: string): Promise<ResumeRecord | null> {
    const row = await this.prisma.candidateProfile.findUnique({ where: { userId } });
    return row ? row.resume as unknown as ResumeRecord : null;
  }

  async save(resume: ResumeRecord): Promise<ResumeRecord> {
    const row = await this.prisma.candidateProfile.upsert({
      where: { userId: resume.userId },
      create: { userId: resume.userId, resume: resume as never },
      update: { resume: resume as never },
    });
    return row.resume as unknown as ResumeRecord;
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
