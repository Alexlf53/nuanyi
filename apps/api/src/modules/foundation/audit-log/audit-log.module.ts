import { Module } from '@nestjs/common';

import {
  AUDIT_LOG_WRITER,
  AUDIT_LOG_WRITER_DIAGNOSTIC,
} from './audit-log-writer';
import { PrismaService } from '../database/prisma.service';
import { DatabaseModule } from '../database/database.module';
import { createAuditLogWriterProvider } from './audit-log.prisma-writer';

@Module({
  imports: [DatabaseModule],
  providers: [
    {
      provide: AUDIT_LOG_WRITER,
      inject: [PrismaService],
      useFactory: (prisma: PrismaService) => createAuditLogWriterProvider(prisma),
    },
    {
      provide: AUDIT_LOG_WRITER_DIAGNOSTIC,
      inject: [PrismaService],
      useFactory: (prisma: PrismaService) =>
        createAuditLogWriterProvider(prisma).getDiagnostic(),
    },
  ],
  exports: [AUDIT_LOG_WRITER, AUDIT_LOG_WRITER_DIAGNOSTIC],
})
export class AuditLogModule {}
