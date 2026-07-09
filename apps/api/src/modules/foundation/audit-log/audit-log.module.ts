import { Module } from '@nestjs/common';

import {
  AUDIT_LOG_WRITER,
  AUDIT_LOG_WRITER_DIAGNOSTIC,
  InProcessAuditLogWriter,
} from './audit-log-writer';

@Module({
  providers: [
    {
      provide: AUDIT_LOG_WRITER,
      useFactory: () => new InProcessAuditLogWriter(),
    },
    {
      provide: AUDIT_LOG_WRITER_DIAGNOSTIC,
      useFactory: () => new InProcessAuditLogWriter().getDiagnostic(),
    },
  ],
  exports: [AUDIT_LOG_WRITER, AUDIT_LOG_WRITER_DIAGNOSTIC],
})
export class AuditLogModule {}
