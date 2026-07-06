import { createAuthHttpException } from './auth-error-response';

export const PRODUCTION_POLICY_SOURCE = Symbol('PRODUCTION_POLICY_SOURCE');
export const PRODUCTION_POLICY_SOURCE_DIAGNOSTIC = Symbol('PRODUCTION_POLICY_SOURCE_DIAGNOSTIC');
export const PRODUCTION_POLICY_SOURCE_MODE_ENV = 'NUNYI_API_PRODUCTION_POLICY_SOURCE_MODE';

export type ProductionPolicySourceName = 'unconfigured' | 'local_test_config';

export interface ProductionPolicySourceDiagnostic {
  configured: boolean;
  source: ProductionPolicySourceName;
  contractEvidence: boolean;
  productionReady: false;
  exposesPermissionCodes: false;
  exposesRoleMappings: false;
  reason: string;
}

export interface ProductionPolicySourcePort {
  getDiagnostic(): ProductionPolicySourceDiagnostic;
  requireConfigured(): void;
}

export class UnconfiguredProductionPolicySource implements ProductionPolicySourcePort {
  getDiagnostic(): ProductionPolicySourceDiagnostic {
    return createProductionPolicySourceDiagnostic();
  }

  requireConfigured(): void {
    throw createAuthHttpException(503, 'AUTH_POLICY_SOURCE_UNCONFIGURED', '生产权限配置来源尚未配置');
  }
}

export class LocalTestProductionPolicySource implements ProductionPolicySourcePort {
  getDiagnostic(): ProductionPolicySourceDiagnostic {
    return createProductionPolicySourceDiagnostic({
      configured: true,
      source: 'local_test_config',
      contractEvidence: true,
      reason: 'local test policy source proves the port contract only; production RBAC still needs a managed policy/config source',
    });
  }

  requireConfigured(): void {}
}

export function createProductionPolicySource(env: NodeJS.ProcessEnv = process.env): ProductionPolicySourcePort {
  return env[PRODUCTION_POLICY_SOURCE_MODE_ENV]?.trim() === 'local_test_config'
    ? new LocalTestProductionPolicySource()
    : new UnconfiguredProductionPolicySource();
}

export function createProductionPolicySourceDiagnostic(input: Partial<ProductionPolicySourceDiagnostic> = {}): ProductionPolicySourceDiagnostic {
  return {
    configured: input.configured ?? false,
    source: input.source ?? 'unconfigured',
    contractEvidence: input.contractEvidence ?? false,
    productionReady: false,
    exposesPermissionCodes: false,
    exposesRoleMappings: false,
    reason: input.reason ?? 'production RBAC policy/config source is not configured yet',
  };
}
