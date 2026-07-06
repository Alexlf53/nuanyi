import { createAuthHttpException } from './auth-error-response';

export const PRODUCTION_POLICY_SOURCE = Symbol('PRODUCTION_POLICY_SOURCE');
export const PRODUCTION_POLICY_SOURCE_DIAGNOSTIC = Symbol('PRODUCTION_POLICY_SOURCE_DIAGNOSTIC');
export const PRODUCTION_POLICY_SOURCE_MODE_ENV = 'NUNYI_API_PRODUCTION_POLICY_SOURCE_MODE';
export const PRODUCTION_POLICY_MANAGED_CONFIG_ENV = 'NUNYI_API_PRODUCTION_POLICY_MANAGED_CONFIG';

export type ProductionPolicySourceName = 'unconfigured' | 'local_test_config' | 'managed_local_config';
export type ProductionPolicyManagedConfigSource = 'none' | 'env';

export interface ProductionPolicySourceDiagnostic {
  configured: boolean;
  source: ProductionPolicySourceName;
  contractEvidence: boolean;
  managedConfigEvidence: boolean;
  externalBackendEvidence: boolean;
  managedConfigSchemaValid: boolean;
  managedConfigSource: ProductionPolicyManagedConfigSource;
  externalBackendAdapterConfigured: boolean;
  exposesPolicyPayload: false;
  productionReady: false;
  exposesPermissionCodes: false;
  exposesRoleMappings: false;
  reason: string;
}

export interface ProductionPolicySourcePort {
  getDiagnostic(): ProductionPolicySourceDiagnostic;
  requireConfigured(): void;
}

export interface ProductionPolicyPromotionGuardResult {
  canPromote: false;
  requiredEvidenceCounts: {
    managedPolicyConfig: number;
    managedConfigSchema: number;
    externalPermissionBackend: number;
  };
  satisfiedEvidenceCounts: {
    managedPolicyConfig: number;
    managedConfigSchema: number;
    externalPermissionBackend: number;
  };
  blockerCounts: {
    realPermissionBackend: number;
  };
  reason: string;
}

export interface ManagedPolicyConfigParseResult {
  valid: true;
  managedPolicyConfig: boolean;
  externalPermissionBackend: boolean;
  source: ProductionPolicyManagedConfigSource;
}

export interface ManagedPolicyConfigAdapterDeltaResult {
  productionReady: false;
  requiredEvidenceCounts: {
    managedConfigSchema: number;
    externalBackendAdapter: number;
    safeErrorShape: number;
  };
  satisfiedEvidenceCounts: {
    managedConfigSchema: number;
    externalBackendAdapter: number;
    safeErrorShape: number;
  };
  blockerCounts: {
    realPermissionBackend: number;
  };
  reason: string;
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

export class ManagedLocalProductionPolicySource implements ProductionPolicySourcePort {
  constructor(private readonly env: NodeJS.ProcessEnv = process.env) {}

  getDiagnostic(): ProductionPolicySourceDiagnostic {
    const config = parseOptionalProductionPolicyManagedConfig(this.env[PRODUCTION_POLICY_MANAGED_CONFIG_ENV]);

    return createProductionPolicySourceDiagnostic({
      configured: true,
      source: 'managed_local_config',
      contractEvidence: true,
      managedConfigEvidence: config?.managedPolicyConfig ?? true,
      managedConfigSchemaValid: config?.valid ?? false,
      managedConfigSource: config?.source ?? 'none',
      externalBackendAdapterConfigured: config?.externalPermissionBackend ?? false,
      externalBackendEvidence: false,
      reason: 'managed local policy source proves config adapter wiring only; production RBAC still needs a real permission backend',
    });
  }

  requireConfigured(): void {}
}

export function createProductionPolicySource(env: NodeJS.ProcessEnv = process.env): ProductionPolicySourcePort {
  const mode = env[PRODUCTION_POLICY_SOURCE_MODE_ENV]?.trim();

  if (mode === 'local_test_config') {
    return new LocalTestProductionPolicySource();
  }
  if (mode === 'managed_local_config') {
    return new ManagedLocalProductionPolicySource(env);
  }

  return new UnconfiguredProductionPolicySource();
}

export function createProductionPolicySourceDiagnostic(input: Partial<ProductionPolicySourceDiagnostic> = {}): ProductionPolicySourceDiagnostic {
  return {
    configured: input.configured ?? false,
    source: input.source ?? 'unconfigured',
    contractEvidence: input.contractEvidence ?? false,
    managedConfigEvidence: input.managedConfigEvidence ?? false,
    externalBackendEvidence: input.externalBackendEvidence ?? false,
    managedConfigSchemaValid: input.managedConfigSchemaValid ?? false,
    managedConfigSource: input.managedConfigSource ?? 'none',
    externalBackendAdapterConfigured: input.externalBackendAdapterConfigured ?? false,
    exposesPolicyPayload: false,
    productionReady: false,
    exposesPermissionCodes: false,
    exposesRoleMappings: false,
    reason: input.reason ?? 'production RBAC policy/config source is not configured yet',
  };
}

export function evaluateProductionPolicyPromotionGuard(
  diagnostic: ProductionPolicySourceDiagnostic,
): ProductionPolicyPromotionGuardResult {
  const managedPolicyConfig = diagnostic.managedConfigEvidence ? 1 : 0;
  const managedConfigSchema = diagnostic.managedConfigSchemaValid ? 1 : 0;
  const externalPermissionBackend = diagnostic.externalBackendEvidence ? 1 : 0;

  return {
    canPromote: false,
    requiredEvidenceCounts: {
      managedPolicyConfig: 1,
      managedConfigSchema: 1,
      externalPermissionBackend: 1,
    },
    satisfiedEvidenceCounts: {
      managedPolicyConfig,
      managedConfigSchema,
      externalPermissionBackend,
    },
    blockerCounts: {
      realPermissionBackend: externalPermissionBackend ? 0 : 1,
    },
    reason: 'runtime promotion requires managed policy config and external permission backend evidence; local config evidence is not production evidence',
  };
}

export function parseProductionPolicyManagedConfig(raw: string | undefined): ManagedPolicyConfigParseResult {
  if (!raw?.trim()) {
    throw createAuthHttpException(503, 'AUTH_POLICY_SOURCE_CONFIG_INVALID', '生产权限配置来源格式无效');
  }

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!isManagedPolicyConfigObject(parsed)) {
      throw new Error('invalid shape');
    }

    return {
      valid: true,
      managedPolicyConfig: parsed.managedPolicyConfig,
      externalPermissionBackend: parsed.externalPermissionBackend,
      source: 'env',
    };
  } catch {
    throw createAuthHttpException(503, 'AUTH_POLICY_SOURCE_CONFIG_INVALID', '生产权限配置来源格式无效');
  }
}

export function evaluateManagedPolicyConfigAdapterDelta(
  diagnostic: ProductionPolicySourceDiagnostic,
): ManagedPolicyConfigAdapterDeltaResult {
  const managedConfigSchema = diagnostic.managedConfigSchemaValid ? 1 : 0;
  const externalBackendAdapter = diagnostic.externalBackendAdapterConfigured ? 1 : 0;

  return {
    productionReady: false,
    requiredEvidenceCounts: {
      managedConfigSchema: 1,
      externalBackendAdapter: 1,
      safeErrorShape: 1,
    },
    satisfiedEvidenceCounts: {
      managedConfigSchema,
      externalBackendAdapter,
      safeErrorShape: 1,
    },
    blockerCounts: {
      realPermissionBackend: externalBackendAdapter ? 0 : 1,
    },
    reason: 'managed policy config schema is only adapter evidence; production promotion still requires an external permission backend',
  };
}

function parseOptionalProductionPolicyManagedConfig(raw: string | undefined): ManagedPolicyConfigParseResult | undefined {
  if (!raw?.trim()) {
    return undefined;
  }

  return parseProductionPolicyManagedConfig(raw);
}

function isManagedPolicyConfigObject(value: unknown): value is {
  version: 1;
  managedPolicyConfig: boolean;
  externalPermissionBackend: boolean;
} {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return (
    candidate.version === 1 &&
    typeof candidate.managedPolicyConfig === 'boolean' &&
    typeof candidate.externalPermissionBackend === 'boolean' &&
    Object.keys(candidate).every((key) =>
      ['version', 'managedPolicyConfig', 'externalPermissionBackend'].includes(key),
    )
  );
}
