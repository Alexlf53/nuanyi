import { APP_GUARD } from '@nestjs/core';
import { Module } from '@nestjs/common';

import { AdminBffModule } from './modules/apps/admin-bff/admin-bff.module';
import { EnterpriseBffModule } from './modules/apps/enterprise-bff/enterprise-bff.module';
import { MarketingBffModule } from './modules/apps/marketing-bff/marketing-bff.module';
import { MiniappBffModule } from './modules/apps/miniapp-bff/miniapp-bff.module';
import { ApplicationsDomainModule } from './modules/domain/applications/applications.module';
import { AuditCenterDomainModule } from './modules/domain/audit-center/audit-center.module';
import { CompanyOnboardingDomainModule } from './modules/domain/company-onboarding/company-onboarding.module';
import { DisabilityCertificationDomainModule } from './modules/domain/disability-certification/disability-certification.module';
import { InterviewsDomainModule } from './modules/domain/interviews/interviews.module';
import { JobsDomainModule } from './modules/domain/jobs/jobs.module';
import { LeadsDomainModule } from './modules/domain/leads/leads.module';
import { ConfigModule } from './modules/foundation/config/config.module';
import { AuditLogModule } from './modules/foundation/audit-log/audit-log.module';
import { AuthModule } from './modules/foundation/auth/auth.module';
import { DatabaseModule } from './modules/foundation/database/database.module';
import { DiagnosticsModule } from './modules/foundation/diagnostics';
import { DictionariesModule } from './modules/foundation/dictionaries/dictionaries.module';
import { MaterialAccessModule } from './modules/foundation/files/material-access.module';
import { MATERIAL_ACCESS_LOOKUP } from './modules/foundation/files/material-access.policy';
import { DisabilityCertificationMaterialAccessLookup } from './modules/domain/disability-certification/disability-certification.material-access-lookup';
import { AppMaterialAccessLookup } from './app.material-access.lookup';
import { HealthController } from './modules/foundation/health/health.controller';
import { ROOT_DIAGNOSTIC_PROVIDERS, ROOT_DIAGNOSTIC_REGISTRY } from './app.diagnostics';
import { DefaultDevAcceptanceSeedService } from './modules/dev/default-dev-acceptance-seed';
import { MinimalAuthDomainModule } from './modules/domain/auth/auth.module';
import { RoutePermissionGuard } from './modules/foundation/auth/route-permission.guard';
import { EnterpriseCompanyAuthGuard } from './modules/apps/enterprise-bff/enterprise-company-auth.guard';
import { JsonBodyParserErrorMiddleware } from './common/http/json-body-parser-error-middleware';
import { LocationModule } from './modules/foundation/location/location.module';

@Module({
  imports: [
    ConfigModule,
    LocationModule,
    AuditLogModule,
    AuthModule,
    MaterialAccessModule.registerLookup({
      provide: MATERIAL_ACCESS_LOOKUP,
      useClass: AppMaterialAccessLookup,
    }, [DisabilityCertificationDomainModule, ApplicationsDomainModule]),
    DatabaseModule,
    DictionariesModule,
    DiagnosticsModule,
    CompanyOnboardingDomainModule,
    MinimalAuthDomainModule,
    JobsDomainModule,
    ApplicationsDomainModule,
    DisabilityCertificationDomainModule,
    InterviewsDomainModule,
    AuditCenterDomainModule,
    LeadsDomainModule,
    MiniappBffModule,
    EnterpriseBffModule,
    AdminBffModule,
    MarketingBffModule
  ],
  controllers: [HealthController],
  providers: [
    ROOT_DIAGNOSTIC_PROVIDERS,
    ROOT_DIAGNOSTIC_REGISTRY,
    DefaultDevAcceptanceSeedService,
    AppMaterialAccessLookup,
    DisabilityCertificationMaterialAccessLookup,
    { provide: APP_GUARD, useExisting: RoutePermissionGuard },
    { provide: APP_GUARD, useExisting: EnterpriseCompanyAuthGuard },
    JsonBodyParserErrorMiddleware,
  ]
})
export class AppModule {}
