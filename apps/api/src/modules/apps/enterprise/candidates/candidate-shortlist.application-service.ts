import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';

import { AUDIT_LOG_WRITER, AuditLogWriterPort } from '../../../foundation/audit-log/audit-log-writer';
import { createDataScopeDeniedException } from '../../../foundation/auth/data-scope-policy';
import {
  EnterpriseCandidateByJobShortlistDto,
  EnterpriseCandidateByJobShortlistWriteResponseDto,
} from './candidate.dto';
import { EnterpriseCandidateJobSearchRepository } from './candidate-job-search.repository';
import { EnterpriseCandidateShortlistRepository } from './candidate-shortlist.repository';

interface EnterpriseTalentShortlistScope {
  companyId: string | undefined;
  accountId: string | undefined;
}

@Injectable()
export class EnterpriseCandidateShortlistApplicationService {
  constructor(
    @Inject(EnterpriseCandidateJobSearchRepository)
    private readonly jobSearchRepository: EnterpriseCandidateJobSearchRepository,
    @Inject(EnterpriseCandidateShortlistRepository)
    private readonly shortlistRepository: EnterpriseCandidateShortlistRepository,
    @Inject(AUDIT_LOG_WRITER)
    private readonly auditLogWriter: AuditLogWriterPort,
  ) {}

  async create(
    scope: EnterpriseTalentShortlistScope,
    candidateId: string,
  ): Promise<EnterpriseCandidateByJobShortlistWriteResponseDto> {
    const { companyId, accountId } = requireScope(scope);
    await assertCandidateMatchesPublishedJob(this.jobSearchRepository, companyId, candidateId);
    const result = await this.shortlistRepository.createIdempotent(companyId, candidateId, accountId);

    await this.auditLogWriter.write({
      category: 'leadWriteActions',
      actorKind: 'enterprise',
      resourceKind: 'candidate',
      action: 'shortlist',
      outcome: 'accepted',
      correlationId: `${companyId}:${candidateId}:shortlist`,
      operatorName: accountId,
      module: 'enterprise.talent-pool',
      targetObject: candidateId,
      result: result.created ? 'created' : 'idempotent',
    });

    return { shortlist: toShortlistDto(result.shortlist), created: result.created };
  }

  async get(scope: EnterpriseTalentShortlistScope, candidateId: string): Promise<EnterpriseCandidateByJobShortlistDto> {
    const { companyId } = requireScope(scope);
    await assertCandidateMatchesPublishedJob(this.jobSearchRepository, companyId, candidateId);
    const shortlist = await this.shortlistRepository.find(companyId, candidateId);
    if (!shortlist) {
      throw new NotFoundException('候选人尚未加入待定');
    }
    return toShortlistDto(shortlist);
  }
}

async function assertCandidateMatchesPublishedJob(
  repository: EnterpriseCandidateJobSearchRepository,
  companyId: string,
  candidateId: string,
) {
  const match = await repository.findCandidateByPublishedJobMatch(companyId, candidateId);
  if (match.kind === 'not_found') {
    throw new NotFoundException('候选人不存在');
  }
  if (match.kind === 'not_matched') {
    throw createDataScopeDeniedException();
  }
}

function requireScope(scope: EnterpriseTalentShortlistScope) {
  if (!scope.companyId?.trim() || !scope.accountId?.trim()) {
    throw new BadRequestException('Enterprise scope is required');
  }
  return { companyId: scope.companyId, accountId: scope.accountId };
}

function toShortlistDto(record: { candidateId: string; createdAt: string }): EnterpriseCandidateByJobShortlistDto {
  return { candidateId: record.candidateId, shortlistedAt: record.createdAt };
}
