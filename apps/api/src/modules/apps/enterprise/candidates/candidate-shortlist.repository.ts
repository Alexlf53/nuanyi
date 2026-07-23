import { Inject, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaService } from '../../../foundation/database/prisma.service';

export interface EnterpriseTalentShortlistRecord {
  candidateId: string;
  createdAt: string;
}

@Injectable()
export class EnterpriseCandidateShortlistRepository {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async find(companyId: string, candidateId: string): Promise<EnterpriseTalentShortlistRecord | null> {
    const record = await this.prisma.enterpriseTalentShortlist.findUnique({
      where: { companyId_candidateId: { companyId, candidateId } },
      select: { candidateId: true, createdAt: true },
    });

    return record ? toShortlistRecord(record) : null;
  }

  async createIdempotent(
    companyId: string,
    candidateId: string,
    createdByAccountId: string,
  ): Promise<{ shortlist: EnterpriseTalentShortlistRecord; created: boolean }> {
    try {
      const record = await this.prisma.enterpriseTalentShortlist.create({
        data: { companyId, candidateId, createdByAccountId },
        select: { candidateId: true, createdAt: true },
      });
      return { shortlist: toShortlistRecord(record), created: true };
    } catch (error) {
      if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== 'P2002') {
        throw error;
      }

      const shortlist = await this.find(companyId, candidateId);
      if (!shortlist) {
        throw error;
      }
      return { shortlist, created: false };
    }
  }
}

function toShortlistRecord(record: { candidateId: string; createdAt: Date }): EnterpriseTalentShortlistRecord {
  return { candidateId: record.candidateId, createdAt: record.createdAt.toISOString() };
}
