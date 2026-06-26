import { Module } from '@nestjs/common';

import { AdminBffModule } from './modules/apps/admin-bff/admin-bff.module';
import { EnterpriseBffModule } from './modules/apps/enterprise-bff/enterprise-bff.module';
import { MiniappBffModule } from './modules/apps/miniapp-bff/miniapp-bff.module';
import { ApplicationsDomainModule } from './modules/domain/applications/applications.module';
import { AuditCenterDomainModule } from './modules/domain/audit-center/audit-center.module';
import { InterviewsDomainModule } from './modules/domain/interviews/interviews.module';
import { JobsDomainModule } from './modules/domain/jobs/jobs.module';
import { LeadsDomainModule } from './modules/domain/leads/leads.module';
import { ConfigModule } from './modules/foundation/config/config.module';
import { DatabaseModule } from './modules/foundation/database/database.module';
import { HealthModule } from './modules/foundation/health/health.module';

@Module({
  imports: [
    ConfigModule,
    DatabaseModule,
    HealthModule,
    JobsDomainModule,
    ApplicationsDomainModule,
    InterviewsDomainModule,
    AuditCenterDomainModule,
    LeadsDomainModule,
    MiniappBffModule,
    EnterpriseBffModule,
    AdminBffModule
  ]
})
export class AppModule {}
