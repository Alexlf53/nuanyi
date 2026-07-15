import { Inject, Injectable } from '@nestjs/common';
import { PlatformPermissionCode } from '@nuanyi/shared-kernel';
import { AUDIT_LOG_WRITER, AuditLogWriterPort } from '../../../foundation/audit-log/audit-log-writer';
import { AdminSessionService } from '../../../foundation/auth/admin-session.service';
import { RequestContext } from '../../../foundation/auth/request-context';
import type { AdminOperationLogDto, AdminOperationLogListDto } from './operation-log.dto';

@Injectable()
export class AdminOperationLogApplicationService {
  constructor(
    @Inject(AUDIT_LOG_WRITER)
    private readonly auditLogWriter: AuditLogWriterPort,
    @Inject(AdminSessionService)
    private readonly adminSessionService: AdminSessionService,
  ) {}

  async list(requestContext: RequestContext, query: { keyword?: string; module?: string; result?: string; page?: string; pageSize?: string } = {}): Promise<AdminOperationLogListDto> {
    const session = this.adminSessionService.fromRequestContext(requestContext);
    this.adminSessionService.assertPermission(session, PlatformPermissionCode.OperationLogRead);
    const page = normalizePositiveInteger(query.page, 1);
    const pageSize = normalizePositiveInteger(query.pageSize, 20, 100);
    const result = await this.auditLogWriter.listPage({ keyword: query.keyword, module: query.module, result: query.result, page, pageSize });
    const envelopes = result.items;
    const items = envelopes
      .map((envelope, index): AdminOperationLogDto => ({
        logId: `operation-log-${index + 1}`,
        operatorName: envelope.operatorName ?? envelope.actorKind ?? 'system',
        module: envelope.module ?? mapResourceKind(envelope.resourceKind),
        action: envelope.actionLabel ?? mapAction(envelope.action),
        targetObject: envelope.targetObject ?? mapResourceKind(envelope.resourceKind),
        beforeStatus: envelope.beforeStatus ?? null,
        afterStatus: envelope.afterStatus ?? null,
        result: envelope.result ?? mapOutcome(envelope.outcome),
        operatedAt: envelope.operatedAt,
      }));

    return { items, pagination: { page, pageSize, totalItems: result.total, totalPages: Math.ceil(result.total / pageSize) } };
  }
}

function normalizePositiveInteger(value: string | undefined, fallback: number, maximum = Number.MAX_SAFE_INTEGER) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? Math.min(parsed, maximum) : fallback;
}

function mapResourceKind(resourceKind: string | undefined) {
  const labels: Record<string, string> = {
    auditTask: '审核任务',
    material: '材料',
    lead: '线索',
    application: '投递',
    interview: '面试',
  };

  return resourceKind ? labels[resourceKind] : '系统';
}

function mapAction(action: string | undefined) {
  const labels: Record<string, string> = {
    review: '审核',
    view: '查看',
    assign: '分配',
    follow: '跟进',
    complete: '完单',
    update: '更新',
    invite: '邀约',
  };

  return action ? labels[action] : '记录';
}

function mapOutcome(outcome: string | undefined) {
  const labels: Record<string, string> = {
    accepted: '成功',
    rejected: '拒绝',
    degraded: '降级',
    denied: '拒绝',
  };

  return outcome ? labels[outcome] : '已记录';
}
