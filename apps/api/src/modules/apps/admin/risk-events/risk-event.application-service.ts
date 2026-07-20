import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PlatformPermissionCode, RiskRecordDto } from '@nuanyi/shared-kernel';
import { toPageMeta } from '../../../../common/dto/pagination.dto';
import {
  AUDIT_LOG_WRITER,
  AuditLogWriterPort,
} from '../../../foundation/audit-log/audit-log-writer';
import { AdminSessionService } from '../../../foundation/auth/admin-session.service';
import { RequestContext } from '../../../foundation/auth/request-context';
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
}
