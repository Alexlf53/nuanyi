import assert from 'node:assert/strict';
import { BadRequestException } from '@nestjs/common';
import {
  PlatformPermissionCode,
  SystemConfigKey,
} from '@nuanyi/shared-kernel';

import { AdminSystemConfigApplicationService } from '../src/modules/apps/admin/system-config/system-config.application-service';
import { AdminSystemConfigPrismaRepository } from '../src/modules/apps/admin/system-config/system-config.prisma-repository';
import { InProcessAuditLogWriter } from '../src/modules/foundation/audit-log/audit-log-writer';
import { AdminSessionService } from '../src/modules/foundation/auth/admin-session.service';
import { HeaderSessionAdapter } from '../src/modules/foundation/auth/session-adapter';
import { parseSystemConfigWriteDto } from '../src/modules/apps/admin/system-config/system-config.dto';

const rows: Array<Record<string, unknown>> = [];
let timestamp = 0;
const prisma = {
  systemConfig: {
    findMany: async () => [...rows],
    findUnique: async ({ where }: { where: { key: string } }) => rows.find((row) => row.key === where.key) ?? null,
    create: async ({ data }: { data: Record<string, unknown> }) => {
      const row = {
        ...data,
        createdAt: new Date(`2026-07-20T00:00:0${timestamp}.000Z`),
        updatedAt: new Date(`2026-07-20T00:00:0${timestamp++}.000Z`),
      };
      rows.push(row);
      return row;
    },
    update: async ({ where, data }: { where: { key: string }; data: Record<string, unknown> }) => {
      const row = rows.find((item) => item.key === where.key);
      if (!row) throw new Error('system config missing');
      Object.assign(row, data, { updatedAt: new Date(`2026-07-20T00:00:0${timestamp++}.000Z`) });
      return row;
    },
  },
};

class RecordingAuditLogWriter extends InProcessAuditLogWriter {
  readonly events: Array<Record<string, unknown>> = [];

  override async write(event: Parameters<InProcessAuditLogWriter['write']>[0]) {
    this.events.push(event);
    return super.write(event);
  }
}

async function main() {
  for (const [key, body, code] of [
    ['unknown.config', { value: 1 }, 'ADMIN_SYSTEM_CONFIG_INVALID_KEY'],
    [SystemConfigKey.ApplicationFeedbackReminderDays, { value: 0 }, 'ADMIN_SYSTEM_CONFIG_INVALID_VALUE'],
    [SystemConfigKey.CustomerServicePhone, { value: 'invalid phone!' }, 'ADMIN_SYSTEM_CONFIG_INVALID_VALUE'],
  ] as const) {
    assert.throws(
      () => parseSystemConfigWriteDto(key, body),
      (error) => {
        assert.equal(error instanceof BadRequestException, true);
        assert.equal((error as BadRequestException).getResponse().error.code, code);
        return true;
      },
    );
  }

  const sessions = new AdminSessionService(new HeaderSessionAdapter());
  const context = {
    ...sessions.resolve({ accountId: 'system-config-admin' }).requestContext,
    permissions: [PlatformPermissionCode.RoleWrite],
  };
  const audit = new RecordingAuditLogWriter();
  const service = new AdminSystemConfigApplicationService(
    new AdminSystemConfigPrismaRepository(prisma as never),
    sessions,
    audit,
  );

  const initial = await service.list(context, { page: '1', pageSize: '20' });
  assert.equal(initial.items.length, 3);
  assert.equal(
    initial.items.find((item) => item.key === SystemConfigKey.ApplicationFeedbackReminderDays)?.displayValue,
    '2',
  );

  const saved = await service.update(context, {
    key: SystemConfigKey.ApplicationFeedbackReminderDays,
    value: 3,
    reason: '调整企业反馈提醒时效',
  });
  assert.equal(saved.displayValue, '3');
  assert.equal(saved.updatedByAccountId, 'system-config-admin');
  assert.equal(audit.events.length, 1);
  assert.equal(audit.events[0]?.targetObject, SystemConfigKey.ApplicationFeedbackReminderDays);
  assert.equal(JSON.stringify(audit.events[0]).includes('3'), false);

  const restartedService = new AdminSystemConfigApplicationService(
    new AdminSystemConfigPrismaRepository(prisma as never),
    sessions,
    audit,
  );
  const restarted = await restartedService.list(context, { page: '1', pageSize: '20' });
  assert.equal(
    restarted.items.find((item) => item.key === SystemConfigKey.ApplicationFeedbackReminderDays)?.displayValue,
    '3',
  );

  const repeated = await service.update(context, {
    key: SystemConfigKey.ApplicationFeedbackReminderDays,
    value: 3,
  });
  assert.equal(repeated.updatedAt, saved.updatedAt);
  assert.equal(audit.events.length, 1);
}

void main().then(() => console.log('admin system config contract passed'));
