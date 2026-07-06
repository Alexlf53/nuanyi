import { Module } from '@nestjs/common';

import {
  AUDIT_LOG_WRITER,
  AUDIT_LOG_WRITER_DIAGNOSTIC,
  UnconfiguredAuditLogWriter,
} from './audit-log-writer';

@Module({
  providers: [
    {
      provide: AUDIT_LOG_WRITER,
      useFactory: () => new UnconfiguredAuditLogWriter(),
    },
    {
      provide: AUDIT_LOG_WRITER_DIAGNOSTIC,
      useFactory: () => new UnconfiguredAuditLogWriter().getDiagnostic(),
    },
  ],
  exports: [AUDIT_LOG_WRITER, AUDIT_LOG_WRITER_DIAGNOSTIC],
})
export class AuditLogModule {}
