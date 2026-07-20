import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  PlatformPermissionCode,
  RiskDispositionConclusion,
  RiskRecordDto,
  RiskStatus,
} from '@nuanyi/shared-kernel';
import { toPageMeta } from '../../../../common/dto/pagination.dto';
import {
  AUDIT_LOG_WRITER,
  AuditLogWriterPort,
} from '../../../foundation/audit-log/audit-log-writer';
import { AdminSessionService } from '../../../foundation/auth/admin-session.service';
import { RequestContext } from '../../../foundation/auth/request-context';
import { RiskEventDispositionDto } from './risk-rule.dto';
import { AdminRiskEventPrismaRepository } from './risk-event.prisma-repository';

@Injectable()
export class AdminRiskEventApplicationService {
  constructor(
    @Inject(AdminRiskEventPrismaRepository)
    private readonly repository: AdminRiskEventPrismaRepository,
    @Inject(AdminSessionService)
    private readonly sessions: AdminSessionService,
    @Inject(AUDIT_LOG_WRITER)
    private readonly audit: AuditLogWriterPort,
  ) {}

  async list(
    context: RequestContext,
    query: { page?: string; pageSize?: string },
  ) {
    const session = this.sessions.fromRequestContext(context);
    this.sessions.assertPermission(session, PlatformPermissionCode.RiskRead);

    const page = Math.max(1, Number(query.page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(query.pageSize) || 20));
    const result = await this.repository.list(page, pageSize);

    return {
      items: result.items,
      pagination: toPageMeta(page, pageSize, result.total),
    };
  }

  async get(context: RequestContext, riskId: string) {
    const session = this.sessions.fromRequestContext(context);
    this.sessions.assertPermission(session, PlatformPermissionCode.RiskRead);

    const item = await this.repository.get(riskId);
    if (!item) {
      throw new NotFoundException('风险事件不存在');
    }

    return item;
  }

  async create(
    context: RequestContext,
    input: Omit<RiskRecordDto, 'riskId' | 'createdAt' | 'updatedAt'>,
  ) {
    const session = this.sessions.fromRequestContext(context);
    this.sessions.assertPermission(session, PlatformPermissionCode.RiskWrite);

    const item = await this.repository.create(input);
    await this.audit.write({
      category: 'leadWriteActions',
      actorKind: 'admin',
      resourceKind: 'application',
      action: 'update',
      outcome: 'accepted',
      correlationId: item.riskId,
      module: 'risk',
      targetObject: item.objectId,
    });

    return item;
  }

  async disposition(
    context: RequestContext,
    riskId: string,
    input: RiskEventDispositionDto,
  ) {
    const session = this.sessions.fromRequestContext(context);
    this.sessions.assertPermission(session, PlatformPermissionCode.RiskWrite);

    const current = await this.repository.get(riskId);
    if (!current) {
      throw new NotFoundException('风险事件不存在');
    }
    assertDispositionTransition(current.status, input);

    const terminal = input.status === RiskStatus.Resolved || input.status === RiskStatus.Dismissed;
    const item = await this.repository.updateDisposition({
      riskId,
      status: input.status,
      ...(input.action !== undefined ? { action: input.action } : {}),
      ...(input.conclusion !== undefined ? { dispositionConclusion: input.conclusion } : {}),
      ...(input.note !== undefined ? { dispositionNote: input.note } : {}),
      dispositionByAccountId: session.accountId,
      ...(terminal ? { disposedAt: new Date() } : {}),
    });
    await this.audit.write({
      category: 'leadWriteActions',
      actorKind: 'admin',
      resourceKind: 'riskEvent',
      action: 'update',
      outcome: 'accepted',
      correlationId: item.riskId,
      module: 'risk',
      targetObject: item.riskId,
      beforeStatus: current.status,
      afterStatus: item.status,
      actionLabel: '风险事件人工处置',
    });

    return item;
  }
}

function assertDispositionTransition(
  currentStatus: RiskStatus,
  input: RiskEventDispositionDto,
) {
  if (currentStatus === RiskStatus.Resolved || currentStatus === RiskStatus.Dismissed) {
    throwInvalidDispositionState();
  }
  if (input.status === RiskStatus.Open || input.status === currentStatus) {
    throwInvalidDispositionState();
  }
  if (input.status === RiskStatus.Resolved && input.conclusion !== RiskDispositionConclusion.Confirmed) {
    throwInvalidDispositionState();
  }
  if (input.status === RiskStatus.Dismissed && input.conclusion !== RiskDispositionConclusion.Dismissed) {
    throwInvalidDispositionState();
  }
}

function throwInvalidDispositionState(): never {
  throw new BadRequestException({
    success: false,
    error: {
      code: 'ADMIN_RISK_DISPOSITION_INVALID_TRANSITION',
      message: '风险事件处置状态流转不合法',
    },
  });
}
