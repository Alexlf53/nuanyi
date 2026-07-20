import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import {
  getSystemConfigDefinition,
  PlatformPermissionCode,
  SystemConfigKey,
  SystemConfigModule,
  SystemConfigReadDto,
  SystemConfigValueDisplayMode,
  SystemConfigWriteDto,
  systemConfigDefinitions,
} from '@nuanyi/shared-kernel';

import { PageResponseDto, toPageMeta } from '../../../../common/dto/pagination.dto';
import {
  AUDIT_LOG_WRITER,
  AuditLogWriterPort,
} from '../../../foundation/audit-log/audit-log-writer';
import { AdminSessionService } from '../../../foundation/auth/admin-session.service';
import { RequestContext } from '../../../foundation/auth/request-context';
import { AdminSystemConfigListQueryDto } from './system-config.dto';
import {
  AdminSystemConfigPrismaRepository,
  SystemConfigStoredRecord,
} from './system-config.prisma-repository';

const MAX_PAGE_SIZE = 100;

@Injectable()
export class AdminSystemConfigApplicationService {
  constructor(
    @Inject(AdminSystemConfigPrismaRepository)
    private readonly repository: AdminSystemConfigPrismaRepository,
    @Inject(AdminSessionService)
    private readonly sessions: AdminSessionService,
    @Inject(AUDIT_LOG_WRITER)
    private readonly audit: AuditLogWriterPort,
  ) {}

  async list(
    context: RequestContext,
    query: AdminSystemConfigListQueryDto,
  ): Promise<PageResponseDto<SystemConfigReadDto>> {
    const session = this.sessions.fromRequestContext(context);
    this.sessions.assertPermission(session, PlatformPermissionCode.RoleWrite);

    const { page, pageSize } = normalizePage(query);
    const module = normalizeModule(query.module);
    const records = new Map((await this.repository.list()).map((item) => [item.key, item]));
    const items = Object.values(systemConfigDefinitions)
      .filter((definition) => !module || definition.module === module)
      .map((definition) => toReadDto(definition.key, records.get(definition.key)))
      .sort((left, right) => left.key.localeCompare(right.key));
    const start = (page - 1) * pageSize;

    return {
      items: items.slice(start, start + pageSize),
      pagination: toPageMeta(page, pageSize, items.length),
    };
  }

  async update(
    context: RequestContext,
    input: SystemConfigWriteDto,
  ): Promise<SystemConfigReadDto> {
    const session = this.sessions.fromRequestContext(context);
    this.sessions.assertPermission(session, PlatformPermissionCode.RoleWrite);
    const current = await this.repository.get(input.key);

    if (input.expectedUpdatedAt && current?.updatedAt !== input.expectedUpdatedAt) {
      throw new BadRequestException({
        success: false,
        error: { code: 'ADMIN_SYSTEM_CONFIG_STALE_WRITE', message: '系统配置已被更新，请刷新后重试' },
      });
    }

    const result = await this.repository.save({
      key: input.key,
      value: input.value,
      updatedByAccountId: session.accountId,
    });
    if (result.changed) {
      await this.audit.write({
        category: 'leadWriteActions',
        actorKind: 'admin',
        resourceKind: 'systemConfig',
        action: 'update',
        outcome: 'accepted',
        correlationId: input.key,
        module: 'system_config',
        actionLabel: '更新系统配置',
        targetObject: input.key,
      });
    }

    return toReadDto(input.key, result.item);
  }
}

function normalizePage(query: AdminSystemConfigListQueryDto) {
  const page = normalizePositiveInteger(query.page, 1, 'page');
  const pageSize = normalizePositiveInteger(query.pageSize, 20, 'pageSize');
  if (pageSize > MAX_PAGE_SIZE) {
    throw new BadRequestException({
      success: false,
      error: { code: 'ADMIN_SYSTEM_CONFIG_INVALID_PAGE', message: `每页数量不能超过 ${MAX_PAGE_SIZE}` },
    });
  }
  return { page, pageSize };
}

function normalizePositiveInteger(value: string | undefined, fallback: number, field: 'page' | 'pageSize') {
  if (value === undefined) return fallback;
  const numberValue = Number(value);
  if (!Number.isInteger(numberValue) || numberValue <= 0) {
    throw new BadRequestException({
      success: false,
      error: { code: 'ADMIN_SYSTEM_CONFIG_INVALID_PAGE', message: `分页参数 ${field} 不合法` },
    });
  }
  return numberValue;
}

function normalizeModule(value: string | undefined) {
  if (!value) return undefined;
  if (!Object.values(SystemConfigModule).includes(value as SystemConfigModule)) {
    throw new BadRequestException({
      success: false,
      error: { code: 'ADMIN_SYSTEM_CONFIG_INVALID_MODULE', message: '系统配置模块不存在' },
    });
  }
  return value as SystemConfigModule;
}

function toReadDto(key: SystemConfigKey, record?: SystemConfigStoredRecord): SystemConfigReadDto {
  const definition = getSystemConfigDefinition(key);
  const value = record?.value ?? definition.defaultValue;
  const isMasked = definition.displayMode !== SystemConfigValueDisplayMode.Public;

  return {
    key,
    module: definition.module,
    scope: definition.scope,
    valueType: definition.valueType,
    displayMode: definition.displayMode,
    displayValue: isMasked
      ? value === undefined ? '未配置' : '******'
      : value === undefined ? '未配置' : String(value),
    isMasked,
    updatedAt: record?.updatedAt ?? '',
    ...(record?.updatedByAccountId ? { updatedByAccountId: record.updatedByAccountId } : {}),
  } as SystemConfigReadDto;
}
