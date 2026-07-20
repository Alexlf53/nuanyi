import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PlatformPermissionCode, RiskRuleDto } from '@nuanyi/shared-kernel';

import {
  AUDIT_LOG_WRITER,
  AuditLogWriterPort,
} from '../../../foundation/audit-log/audit-log-writer';
import { AdminSessionService } from '../../../foundation/auth/admin-session.service';
import { RequestContext } from '../../../foundation/auth/request-context';
import { AdminRiskRulePrismaRepository } from './risk-rule.prisma-repository';

@Injectable()
export class AdminRiskRuleApplicationService {
  constructor(
    @Inject(AdminRiskRulePrismaRepository)
    private readonly repository: AdminRiskRulePrismaRepository,
    @Inject(AdminSessionService)
    private readonly sessions: AdminSessionService,
    @Inject(AUDIT_LOG_WRITER)
    private readonly audit: AuditLogWriterPort,
  ) {}

  async list(context: RequestContext) {
    const session = this.sessions.fromRequestContext(context);
    this.sessions.assertPermission(session, PlatformPermissionCode.RiskRead);

    return this.repository.list();
  }

  async create(
    context: RequestContext,
    input: Omit<RiskRuleDto, 'ruleId' | 'enabled' | 'createdAt' | 'updatedAt'>,
  ) {
    const session = this.sessions.fromRequestContext(context);
    this.sessions.assertPermission(session, PlatformPermissionCode.RiskWrite);

    try {
      const item = await this.repository.create(input);
      await this.writeAudit(item.ruleId, '风险规则已创建');
      return item;
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException('风险规则编码已存在');
      }
      throw error;
    }
  }

  async update(
    context: RequestContext,
    riskRuleId: string,
    input: Omit<RiskRuleDto, 'ruleId' | 'code' | 'enabled' | 'createdAt' | 'updatedAt'>,
  ) {
    const session = this.sessions.fromRequestContext(context);
    this.sessions.assertPermission(session, PlatformPermissionCode.RiskWrite);
    await this.requireRule(riskRuleId);

    const item = await this.repository.update(riskRuleId, input);
    await this.writeAudit(item.ruleId, '风险规则已更新');
    return item;
  }

  async setEnabled(context: RequestContext, riskRuleId: string, enabled: boolean) {
    const session = this.sessions.fromRequestContext(context);
    this.sessions.assertPermission(session, PlatformPermissionCode.RiskWrite);
    await this.requireRule(riskRuleId);

    const item = await this.repository.setEnabled(riskRuleId, enabled);
    await this.writeAudit(item.ruleId, enabled ? '风险规则已启用' : '风险规则已停用');
    return item;
  }

  private async requireRule(riskRuleId: string) {
    const item = await this.repository.get(riskRuleId);
    if (!item) throw new NotFoundException('风险规则不存在');
    return item;
  }

  private async writeAudit(riskRuleId: string, actionLabel: string) {
    await this.audit.write({
      category: 'leadWriteActions',
      actorKind: 'admin',
      resourceKind: 'riskRule',
      action: 'update',
      outcome: 'accepted',
      correlationId: riskRuleId,
      module: 'risk',
      actionLabel,
      targetObject: riskRuleId,
    });
  }
}

function isUniqueViolation(error: unknown) {
  return typeof error === 'object' && error !== null && (error as { code?: string }).code === 'P2002';
}
