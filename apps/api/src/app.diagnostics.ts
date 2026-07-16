import { Provider } from '@nestjs/common';

import {
  createDiagnosticRegistry,
  DiagnosticRegistry,
  DiagnosticItem,
  DiagnosticProvider,
  DIAGNOSTIC_PROVIDERS,
  DIAGNOSTIC_REGISTRY,
} from './modules/foundation/diagnostics';
import {
  RESUME_LEAD_PERSISTENCE_DIAGNOSTIC,
  ResumeLeadPersistenceDiagnostic,
} from './modules/domain/applications/resume-lead.persistence';
import {
  JOB_POSTING_PERSISTENCE_DIAGNOSTIC,
  JobPostingPersistenceDiagnostic,
} from './modules/domain/jobs/job-posting.persistence';
import {
  AUDIT_LOG_WRITER_DIAGNOSTIC,
  AuditLogWriterDiagnostic,
  createAuditLogWriterDiagnostic,
} from './modules/foundation/audit-log/audit-log-writer';
import {
  DATA_SCOPE_RUNTIME_EVIDENCE_DIAGNOSTIC,
  DataScopeRuntimeEvidenceDiagnostic,
  createDataScopeRuntimeEvidenceDiagnostic,
} from './modules/foundation/auth/data-scope-runtime-evidence';
import {
  PRODUCTION_POLICY_SOURCE_DIAGNOSTIC,
  ProductionPolicySourceDiagnostic,
  createProductionPolicySourceDiagnostic,
} from './modules/foundation/auth/production-policy-source';
import { SESSION_SOURCE_DIAGNOSTIC, SessionSourceDiagnostic } from './modules/foundation/auth/session-adapter';
import {
  createMaterialAccessDiagnostic,
  MaterialAccessDiagnostic,
} from './modules/foundation/files/material-access';
import {
  createJobPostingPersistenceDiagnosticProvider,
  createMaterialAccessDiagnosticProvider,
  createResumeLeadPersistenceDiagnosticProvider,
  createSessionSourceDiagnosticProvider,
  JOB_POSTING_PERSISTENCE_DIAGNOSTIC_KEY,
  MATERIAL_ACCESS_DIAGNOSTIC_KEY,
  RESUME_LEAD_PERSISTENCE_DIAGNOSTIC_KEY,
  SESSION_SOURCE_DIAGNOSTIC_KEY,
} from './app.diagnostics.providers';
import {
  createRbacRoutePermissionMetadataDiagnostic,
  createRbacRoutePermissionMetadataDiagnosticProvider,
  RBAC_ROUTE_PERMISSION_METADATA_DIAGNOSTIC_KEY,
} from './app.diagnostics.rbac-calculation';

export {
  createJobPostingPersistenceDiagnosticProvider,
  createMaterialAccessDiagnosticProvider,
  createResumeLeadPersistenceDiagnosticProvider,
  createSessionSourceDiagnosticProvider,
  JOB_POSTING_PERSISTENCE_DIAGNOSTIC_KEY,
  MATERIAL_ACCESS_DIAGNOSTIC_KEY,
  RESUME_LEAD_PERSISTENCE_DIAGNOSTIC_KEY,
  SESSION_SOURCE_DIAGNOSTIC_KEY,
};
export type { RbacRoutePermissionMetadataDiagnostic } from './app.diagnostics.rbac-metadata';
export {
  createRbacRoutePermissionMetadataDiagnostic,
  createRbacRoutePermissionMetadataDiagnosticProvider,
  RBAC_ROUTE_PERMISSION_METADATA_DIAGNOSTIC_KEY,
};

export function createRootDiagnosticProviders(input: {
  resumeLeadPersistence: ResumeLeadPersistenceDiagnostic;
  jobPostingPersistence: JobPostingPersistenceDiagnostic;
  sessionSource: SessionSourceDiagnostic;
  policySource?: ProductionPolicySourceDiagnostic;
  dataScopeEvidence?: DataScopeRuntimeEvidenceDiagnostic;
  auditLogWriter?: AuditLogWriterDiagnostic;
  materialAccess?: MaterialAccessDiagnostic;
}): DiagnosticProvider[] {
  return [
    createResumeLeadPersistenceDiagnosticProvider(input.resumeLeadPersistence),
    createJobPostingPersistenceDiagnosticProvider(input.jobPostingPersistence),
    createSessionSourceDiagnosticProvider(input.sessionSource),
    createMaterialAccessDiagnosticProvider(input.materialAccess ?? createMaterialAccessDiagnostic()),
    createRbacRoutePermissionMetadataDiagnosticProvider(
      input.policySource ?? createProductionPolicySourceDiagnostic(),
      input.dataScopeEvidence ?? createDataScopeRuntimeEvidenceDiagnostic(),
      input.auditLogWriter ?? createAuditLogWriterDiagnostic(),
    ),
  ];
}

export const ROOT_DIAGNOSTIC_PROVIDERS: Provider = {
  provide: DIAGNOSTIC_PROVIDERS,
  inject: [
    RESUME_LEAD_PERSISTENCE_DIAGNOSTIC,
    JOB_POSTING_PERSISTENCE_DIAGNOSTIC,
    SESSION_SOURCE_DIAGNOSTIC,
    PRODUCTION_POLICY_SOURCE_DIAGNOSTIC,
    DATA_SCOPE_RUNTIME_EVIDENCE_DIAGNOSTIC,
    AUDIT_LOG_WRITER_DIAGNOSTIC,
  ],
  useFactory: (
    resumeLeadPersistence: ResumeLeadPersistenceDiagnostic,
    jobPostingPersistence: JobPostingPersistenceDiagnostic,
    sessionSource: SessionSourceDiagnostic,
    policySource: ProductionPolicySourceDiagnostic,
    dataScopeEvidence: DataScopeRuntimeEvidenceDiagnostic,
    auditLogWriter: AuditLogWriterDiagnostic,
  ) =>
    createRootDiagnosticProviders({
      resumeLeadPersistence,
      jobPostingPersistence,
      sessionSource,
      policySource,
      dataScopeEvidence,
      auditLogWriter,
      materialAccess: createMaterialAccessDiagnostic({
        provider: 'dev',
        lookupConfigured: true,
      }),
    }),
};

export const ROOT_DIAGNOSTIC_REGISTRY: Provider = {
  provide: DIAGNOSTIC_REGISTRY,
  inject: [DIAGNOSTIC_PROVIDERS],
  useFactory: (providers: DiagnosticProvider[]): DiagnosticRegistry => createDiagnosticRegistry(providers),
};
