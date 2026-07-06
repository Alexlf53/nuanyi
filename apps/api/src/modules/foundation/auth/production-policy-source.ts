import { readFileSync } from 'node:fs';

import { createAuthHttpException } from './auth-error-response';

export const PRODUCTION_POLICY_SOURCE = Symbol('PRODUCTION_POLICY_SOURCE');
export const PRODUCTION_POLICY_SOURCE_DIAGNOSTIC = Symbol('PRODUCTION_POLICY_SOURCE_DIAGNOSTIC');
export const PRODUCTION_POLICY_SOURCE_MODE_ENV = 'NUNYI_API_PRODUCTION_POLICY_SOURCE_MODE';
export const PRODUCTION_POLICY_MANAGED_CONFIG_ENV = 'NUNYI_API_PRODUCTION_POLICY_MANAGED_CONFIG';
export const PRODUCTION_POLICY_MANAGED_CONFIG_FILE_ENV = 'NUNYI_API_PRODUCTION_POLICY_MANAGED_CONFIG_FILE';
export const PRODUCTION_POLICY_BACKEND_EVIDENCE_ENV = 'NUNYI_API_PRODUCTION_POLICY_BACKEND_EVIDENCE';

export type ProductionPolicySourceName = 'unconfigured' | 'local_test_config' | 'managed_local_config';
export type ProductionPolicyManagedConfigSource = 'none' | 'env' | 'file' | 'config_object';

export interface ProductionPolicySourceDiagnostic {
  configured: boolean;
  source: ProductionPolicySourceName;
  contractEvidence: boolean;
  managedConfigEvidence: boolean;
  externalBackendEvidence: boolean;
  managedConfigSchemaValid: boolean;
  managedConfigSource: ProductionPolicyManagedConfigSource;
  managedConfigSourceConfigured: boolean;
  managedConfigIdentityPresent: boolean;
  externalBackendAdapterConfigured: boolean;
  realPermissionBackendConfigured: boolean;
  productionBackendReady: false;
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
  sourceId: string;
}

export interface ProductionPolicyManagedConfigObject {
  version: 1;
  sourceId: string;
  externalBackendConfigured: boolean;
}

export interface ProductionPolicyBackendEvidenceObject {
  version: 1;
  backendConfigured: boolean;
  productionReady: false;
}

export interface ManagedPolicyConfigAdapterDeltaResult {
  productionReady: false;
  requiredEvidenceCounts: {
    managedConfigSource: number;
    configIdentity: number;
    managedConfigSchema: number;
    externalBackendAdapter: number;
    safeErrorShape: number;
  };
  satisfiedEvidenceCounts: {
    managedConfigSource: number;
    configIdentity: number;
    managedConfigSchema: number;
    externalBackendAdapter: number;
    safeErrorShape: number;
  };
  blockerCounts: {
    realPermissionBackend: number;
  };
  reason: string;
}

export interface ManagedPolicySourceNarrowingResult {
  productionReady: false;
  sourceStateCounts: {
    unconfigured: number;
    invalidConfig: number;
    localManagedConfig: number;
    externalBackendMissing: number;
  };
  remainingGapCounts: {
    realPermissionSource: number;
    externalPermissionBackend: number;
  };
  reason: string;
}

export interface ProductionPolicyBackendAdapterResult {
  productionReady: false;
  sourceStateCounts: {
    unconfigured: number;
    invalidConfig: number;
    localManagedConfig: number;
    externalBackendMissing: number;
  };
  evidenceCounts: {
    managedConfig: number;
    backendAdapter: number;
    safeDiagnostics: number;
    productionBackendReady: number;
  };
  blockerCounts: {
    productionBackendReady: number;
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
  constructor(
    private readonly env: NodeJS.ProcessEnv = process.env,
    private readonly configObject?: ProductionPolicyManagedConfigObject,
  ) {}

  getDiagnostic(): ProductionPolicySourceDiagnostic {
    const config = resolveManagedPolicyConfig(this.env, this.configObject);
    const backendEvidence = resolveProductionPolicyBackendEvidence(this.env);

    return createProductionPolicySourceDiagnostic({
      configured: true,
      source: 'managed_local_config',
      contractEvidence: true,
      managedConfigEvidence: true,
      managedConfigSchemaValid: config?.valid ?? false,
      managedConfigSource: config?.source ?? 'none',
      managedConfigSourceConfigured: Boolean(config),
      managedConfigIdentityPresent: Boolean(config?.sourceId),
      externalBackendAdapterConfigured: config?.externalPermissionBackend ?? false,
      realPermissionBackendConfigured: Boolean(config?.externalPermissionBackend && backendEvidence?.backendConfigured),
      externalBackendEvidence: Boolean(config?.externalPermissionBackend && backendEvidence?.backendConfigured),
      productionBackendReady: false,
      reason: config
        ? `managed local policy source parsed ${formatManagedConfigSource(config.source)} evidence; external permission backend is still not wired`
        : 'managed local policy source proves config adapter wiring only; production RBAC still needs a real permission backend',
    });
  }

  requireConfigured(): void {}
}

function formatManagedConfigSource(source: ProductionPolicyManagedConfigSource): string {
  return source === 'config_object' ? 'config object' : source;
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
    managedConfigSourceConfigured: input.managedConfigSourceConfigured ?? false,
    managedConfigIdentityPresent: input.managedConfigIdentityPresent ?? false,
    externalBackendAdapterConfigured: input.externalBackendAdapterConfigured ?? false,
    realPermissionBackendConfigured: input.realPermissionBackendConfigured ?? false,
    productionBackendReady: false,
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

export function parseProductionPolicyManagedConfig(
  raw: string | undefined,
  source: Exclude<ProductionPolicyManagedConfigSource, 'none'> = 'env',
): ManagedPolicyConfigParseResult {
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
      managedPolicyConfig: true,
      externalPermissionBackend: parsed.externalBackendConfigured,
      source,
      sourceId: parsed.sourceId,
    };
  } catch {
    throw createAuthHttpException(503, 'AUTH_POLICY_SOURCE_CONFIG_INVALID', '生产权限配置来源格式无效');
  }
}

export function evaluateManagedPolicyConfigAdapterDelta(
  diagnostic: ProductionPolicySourceDiagnostic,
): ManagedPolicyConfigAdapterDeltaResult {
  const managedConfigSource = diagnostic.managedConfigSourceConfigured ? 1 : 0;
  const configIdentity = diagnostic.managedConfigIdentityPresent ? 1 : 0;
  const managedConfigSchema = diagnostic.managedConfigSchemaValid ? 1 : 0;
  const externalBackendAdapter = diagnostic.externalBackendAdapterConfigured ? 1 : 0;

  return {
    productionReady: false,
    requiredEvidenceCounts: {
      managedConfigSource: 1,
      configIdentity: 1,
      managedConfigSchema: 1,
      externalBackendAdapter: 1,
      safeErrorShape: 1,
    },
    satisfiedEvidenceCounts: {
      managedConfigSource,
      configIdentity,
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

export function evaluateManagedPolicySourceNarrowing(
  diagnostic: ProductionPolicySourceDiagnostic,
): ManagedPolicySourceNarrowingResult {
  const localManagedConfig = diagnostic.managedConfigSchemaValid ? 1 : 0;
  const externalBackendMissing = diagnostic.externalBackendAdapterConfigured && diagnostic.realPermissionBackendConfigured ? 0 : 1;

  return {
    productionReady: false,
    sourceStateCounts: {
      unconfigured: diagnostic.configured ? 0 : 1,
      invalidConfig: diagnostic.configured && diagnostic.managedConfigSourceConfigured && !diagnostic.managedConfigSchemaValid ? 1 : 0,
      localManagedConfig,
      externalBackendMissing,
    },
    remainingGapCounts: {
      realPermissionSource: diagnostic.realPermissionBackendConfigured ? 0 : 1,
      externalPermissionBackend: externalBackendMissing,
    },
    reason: diagnostic.configured
      ? 'managed config source is narrowed; real permission source still requires an external backend integration'
      : 'policy source is unconfigured; provide a managed config source and external permission backend evidence before promotion',
  };
}

export function evaluateProductionPolicyBackendAdapter(
  diagnostic: ProductionPolicySourceDiagnostic,
): ProductionPolicyBackendAdapterResult {
  const managedConfig = diagnostic.managedConfigSchemaValid ? 1 : 0;
  const backendAdapter = diagnostic.externalBackendEvidence ? 1 : 0;

  return {
    productionReady: false,
    sourceStateCounts: {
      unconfigured: diagnostic.configured ? 0 : 1,
      invalidConfig: diagnostic.configured && diagnostic.managedConfigSourceConfigured && !diagnostic.managedConfigSchemaValid ? 1 : 0,
      localManagedConfig: managedConfig,
      externalBackendMissing: backendAdapter ? 0 : 1,
    },
    evidenceCounts: {
      managedConfig,
      backendAdapter,
      safeDiagnostics: 1,
      productionBackendReady: 0,
    },
    blockerCounts: {
      productionBackendReady: 1,
    },
    reason: backendAdapter
      ? 'policy backend adapter evidence is present but production backend readiness is not verified'
      : 'policy backend adapter is not configured; local managed config evidence is not a production permission backend',
  };
}

export function createProductionPolicySourceFromConfig(
  config: ProductionPolicyManagedConfigObject,
): ProductionPolicySourcePort {
  return new ManagedLocalProductionPolicySource({}, config);
}

export function createProductionPolicySourceFromBackendEvidence(
  evidence: ProductionPolicyBackendEvidenceObject,
): ProductionPolicySourcePort {
  return new ManagedLocalProductionPolicySource({
    [PRODUCTION_POLICY_MANAGED_CONFIG_ENV]: JSON.stringify({
      version: 1,
      sourceId: 'backend-evidence-object',
      externalBackendConfigured: evidence.backendConfigured,
    }),
    [PRODUCTION_POLICY_BACKEND_EVIDENCE_ENV]: JSON.stringify(evidence),
  });
}

function isManagedPolicyConfigObject(value: unknown): value is {
  version: 1;
  sourceId: string;
  externalBackendConfigured: boolean;
} {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return (
    candidate.version === 1 &&
    typeof candidate.sourceId === 'string' &&
    candidate.sourceId.trim().length > 0 &&
    typeof candidate.externalBackendConfigured === 'boolean' &&
    Object.keys(candidate).every((key) =>
      ['version', 'sourceId', 'externalBackendConfigured'].includes(key),
    )
  );
}

function resolveManagedPolicyConfig(
  env: NodeJS.ProcessEnv,
  configObject?: ProductionPolicyManagedConfigObject,
): ManagedPolicyConfigParseResult | undefined {
  if (configObject) {
    return parseProductionPolicyManagedConfig(JSON.stringify(configObject), 'config_object');
  }

  const rawEnv = env[PRODUCTION_POLICY_MANAGED_CONFIG_ENV];
  if (rawEnv?.trim()) {
    return parseProductionPolicyManagedConfig(rawEnv, 'env');
  }

  const filePath = env[PRODUCTION_POLICY_MANAGED_CONFIG_FILE_ENV];
  if (filePath?.trim()) {
    return parseProductionPolicyManagedConfig(readFileSync(filePath, 'utf8'), 'file');
  }

  return undefined;
}

function resolveProductionPolicyBackendEvidence(
  env: NodeJS.ProcessEnv,
): ProductionPolicyBackendEvidenceObject | undefined {
  const raw = env[PRODUCTION_POLICY_BACKEND_EVIDENCE_ENV];
  if (!raw?.trim()) {
    return undefined;
  }

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!isProductionPolicyBackendEvidenceObject(parsed)) {
      throw new Error('invalid shape');
    }

    return parsed;
  } catch {
    throw createAuthHttpException(503, 'AUTH_POLICY_SOURCE_CONFIG_INVALID', '生产权限后端证据格式无效');
  }
}

function isProductionPolicyBackendEvidenceObject(value: unknown): value is ProductionPolicyBackendEvidenceObject {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return (
    candidate.version === 1 &&
    typeof candidate.backendConfigured === 'boolean' &&
    candidate.productionReady === false &&
    Object.keys(candidate).every((key) =>
      ['version', 'backendConfigured', 'productionReady'].includes(key),
    )
  );
}
