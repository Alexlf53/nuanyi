import assert from 'node:assert/strict';
import { DiagnosticItem } from '../../src/modules/foundation/diagnostics';

export function assertNoForbiddenDiagnosticText(value: unknown, forbiddenValues: readonly string[]) {
  const text = JSON.stringify(value);

  for (const forbidden of forbiddenValues) {
    assert.equal(text.includes(forbidden), false, `diagnostic output must not expose ${forbidden}`);
  }
}

export function assertNoSensitiveAuthErrorLeak(value: unknown) {
  assertNoForbiddenDiagnosticText(value, [
    'token',
    'sessionSecret',
    'permissionConfig',
    'internalRoleMap',
  ]);
}

export function findDiagnosticItem(
  diagnostics: readonly DiagnosticItem[],
  key: string,
): DiagnosticItem {
  const item = diagnostics.find((diagnostic) => diagnostic.key === key);

  assert.notEqual(item, undefined, `expected diagnostic item ${key}`);

  return item as DiagnosticItem;
}

export function assertRbacProductionBlockerSummary(
  diagnostic: {
    productionReady: false;
    runtimeEnforcedCounts: { total: number };
    realPermissionSourcePreflight: {
      promotionChecklist: {
        blockerCounts: { realPermissionBackend: number };
      };
    };
    dataScopeEnforcementPreflight: {
      promotionChecklist: {
        blockerCounts: { completeDataScopeEnforcement: number };
      };
    };
    auditLogPreflight: {
      promotionChecklist: {
        blockerCounts: { foundationAuditLog: number };
      };
    };
  },
  expected: {
    runtimeEnforced: number;
    realPermissionBackend: number;
    completeDataScopeEnforcement: number;
    foundationAuditLog: number;
  },
) {
  assert.deepEqual({
    productionReady: diagnostic.productionReady,
    runtimeEnforced: diagnostic.runtimeEnforcedCounts.total,
    realPermissionBackend:
      diagnostic.realPermissionSourcePreflight.promotionChecklist.blockerCounts.realPermissionBackend,
    completeDataScopeEnforcement:
      diagnostic.dataScopeEnforcementPreflight.promotionChecklist.blockerCounts.completeDataScopeEnforcement,
    foundationAuditLog:
      diagnostic.auditLogPreflight.promotionChecklist.blockerCounts.foundationAuditLog,
  }, {
    productionReady: false,
    ...expected,
  });
}
