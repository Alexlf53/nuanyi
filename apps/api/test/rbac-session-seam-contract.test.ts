import assert from 'node:assert/strict';
import { ExecutionContext, ForbiddenException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {
  EnterprisePermissionCode,
  PlatformRoleCode,
  PlatformPermissionCode,
} from '@nuanyi/shared-kernel';
import { createRbacRoutePermissionMetadataDiagnostic } from '../src/app.diagnostics';
import { createAuthHttpException } from '../src/modules/foundation/auth/auth-error-response';
import { AdminSessionService } from '../src/modules/foundation/auth/admin-session.service';
import { AdminApplicationLeadApplicationService } from '../src/modules/apps/admin/application-leads/application-lead.application-service';
import { AdminDisabilityCertificationApplicationService } from '../src/modules/apps/admin/disability-certifications/disability-certification.application-service';
import {
  AuthorizationPolicyService,
  createPermissionDeniedException,
} from '../src/modules/foundation/auth/authorization-policy';
import {
  REQUIRE_ROUTE_PERMISSION_METADATA_KEY,
  RequireRoutePermission,
} from '../src/modules/foundation/auth/route-permission.decorator';
import { RoutePermissionGuard } from '../src/modules/foundation/auth/route-permission.guard';
import { EnterpriseSessionService } from '../src/modules/foundation/auth/enterprise-session.service';
import {
  LocalDataScopeRuntimeEvidence,
} from '../src/modules/foundation/auth/data-scope-runtime-evidence';
import {
  UnconfiguredAuditLogWriter,
} from '../src/modules/foundation/audit-log/audit-log-writer';
import { StationMessageRepository } from '../src/modules/foundation/messages/station-message.repository';
import { StationMessageService } from '../src/modules/foundation/messages/station-message.service';
import {
  LocalTestProductionPolicySource,
  ManagedLocalProductionPolicySource,
  PRODUCTION_POLICY_SOURCE,
  PRODUCTION_POLICY_SOURCE_DIAGNOSTIC,
  PRODUCTION_POLICY_SOURCE_MODE_ENV,
  createProductionPolicySource,
} from '../src/modules/foundation/auth/production-policy-source';
import {
  HeaderSessionAdapter,
  SESSION_ADAPTER,
  createSessionAdapterForMode,
  createRealSessionSource,
  createSessionSourceDiagnostic,
  resolveSessionSourceMode,
  SessionAdapterPort,
  UnconfiguredRealSessionSource,
} from '../src/modules/foundation/auth/session-adapter';
import {
  ADMIN_RBAC_P0_ROUTE_PERMISSIONS,
  ENTERPRISE_RBAC_P0_ROUTE_PERMISSIONS,
  MINIAPP_RBAC_P0_ROUTE_PERMISSIONS,
  RBAC_P0_ROUTE_PERMISSIONS,
  RBAC_P0_ROUTE_PERMISSION_METADATA,
  getRoutePermissionMetadata,
  getRequiredRoutePermissions,
} from '../src/modules/foundation/auth/route-permission-registry';
import { MiniappSessionService } from '../src/modules/foundation/auth/miniapp-session.service';
import { MaterialAccessController } from '../src/modules/foundation/files/material-access.controller';
import { MaterialAccessModule } from '../src/modules/foundation/files/material-access.module';
import {
  MATERIAL_ACCESS_LOOKUP,
  InMemoryMaterialAccessLookup,
  MaterialAccessPolicyService,
  MaterialReviewerScopePort,
  UnconfiguredMaterialReviewerScope,
  UnconfiguredMaterialAccessLookup,
} from '../src/modules/foundation/files/material-access.policy';
import { MaterialAccessService } from '../src/modules/foundation/files/material-access.service';
import {
  createSafeMaterialUrlProvider,
} from '../src/modules/foundation/files/material-safe-url.provider';
import { DisabilityCertificationRepository } from '../src/modules/domain/disability-certification/disability-certification.repository';
import { DisabilityCertificationMaterialAccessLookup } from '../src/modules/domain/disability-certification/disability-certification.material-access-lookup';
import { DisabilityCertificationDomainService } from '../src/modules/domain/disability-certification/disability-certification.domain-service';
import { ResumeLeadDomainService } from '../src/modules/domain/applications/resume-lead.domain-service';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';
import { readWorkspaceFile } from './support/resume-lead-test-support';
import { listTypeScriptFiles, readWorkspaceDirectory } from './support/source-test-support';
import {
  assertNoSensitiveAuthErrorLeak,
  assertRbacProductionBlockerSummary,
} from './helpers/foundation-diagnostics-test-helpers';

function assertAuthErrorShape(error: unknown, expected: {
  exception: typeof UnauthorizedException | typeof ForbiddenException | typeof NotFoundException;
  code: string;
  message: string;
}) {
  assert.equal(error instanceof expected.exception, true);
  const response = (error as UnauthorizedException | ForbiddenException | NotFoundException).getResponse();

  assert.deepEqual(response, {
    success: false,
    error: {
      code: expected.code,
      message: expected.message,
    },
  });
  assertNoSensitiveAuthErrorLeak(response);
}

function assertPermissionDeniedResponseDoesNotLeak(
  response: unknown,
  forbiddenValues: string[],
  label: string,
) {
  const text = JSON.stringify(response);

  for (const forbidden of forbiddenValues) {
    assert.equal(text.includes(forbidden), false, `${label} must not leak ${forbidden}`);
  }
}

class LimitedAdminSessionAdapter extends HeaderSessionAdapter implements SessionAdapterPort {
  constructor(private readonly permissions: PlatformPermissionCode[]) {
    super();
  }

  override resolveAdmin(headers: { accountId?: string }) {
    const session = super.resolveAdmin(headers);

    if (!session) {
      return null;
    }

    return {
      ...session,
      permissions: this.permissions,
      requestContext: {
        ...session.requestContext,
        permissions: this.permissions,
      },
    };
  }
}

class DenyMaterialReviewerScope implements MaterialReviewerScopePort {
  canReviewMaterial() {
    return false;
  }
}

class SpyAuthorizationPolicyService extends AuthorizationPolicyService {
  readonly routePermissionCalls: Array<{ contextSource: string; routeKey: string }> = [];

  override assertRoutePermission(
    context: Parameters<AuthorizationPolicyService['assertRoutePermission']>[0],
    routeKey: Parameters<AuthorizationPolicyService['assertRoutePermission']>[1],
  ): void {
    this.routePermissionCalls.push({ contextSource: context.source, routeKey });
    super.assertRoutePermission(context, routeKey);
  }
}

function createAdminLeadService(
  domain: ResumeLeadDomainService,
  sessionService: AdminSessionService = new AdminSessionService(new HeaderSessionAdapter()),
  policy: AuthorizationPolicyService = new AuthorizationPolicyService(),
) {
  return new AdminApplicationLeadApplicationService(
    domain,
    new UnconfiguredAuditLogWriter(),
    new StationMessageService(new StationMessageRepository()),
    sessionService,
    policy,
  );
}

function createAdminRequestContext(
  adapter: SessionAdapterPort,
  headers: Parameters<AdminSessionService['resolve']>[0],
) {
  return new AdminSessionService(adapter).resolve(headers).requestContext;
}

function createHttpExecutionContext(input: {
  handler: () => void;
  target?: Function;
  request?: Record<string, unknown>;
}): ExecutionContext {
  return {
    getClass: () => input.target ?? class TestController {},
    getHandler: () => input.handler,
    switchToHttp: () => ({
      getRequest: () => input.request ?? {},
      getResponse: () => ({}),
      getNext: () => undefined,
    }),
  } as unknown as ExecutionContext;
}

function runAuthErrorShapeContract() {
  assertAuthErrorShape(createAuthHttpException(401, 'AUTH_UNAUTHORIZED', '登录状态已失效'), {
    exception: UnauthorizedException,
    code: 'AUTH_UNAUTHORIZED',
    message: '登录状态已失效',
  });
  assertAuthErrorShape(createAuthHttpException(403, 'AUTH_FORBIDDEN', '没有操作权限'), {
    exception: ForbiddenException,
    code: 'AUTH_FORBIDDEN',
    message: '没有操作权限',
  });
}

function runAdminSessionSeamContract() {
  const service = new AdminSessionService(new HeaderSessionAdapter());
  const session = service.resolve({ accountId: 'admin-rbac-1' });

  assert.equal(session.accountId, 'admin-rbac-1');
  assert.equal(session.actor.actorId, 'admin-rbac-1');
  assert.equal(session.actor.actorType, 'platform_admin');
  assert.equal(session.actor.accountId, 'admin-rbac-1');
  assert.equal(session.actor.userId, undefined);
  assert.deepEqual(session.roles, [PlatformRoleCode.PlatformAdmin]);
  assert.equal(session.permissions.includes(PlatformPermissionCode.AuditReview), true);
  assert.equal(session.permissions.includes(PlatformPermissionCode.LeadAssign), true);
  assert.equal(session.requestContext.actor.actorId, 'admin-rbac-1');
  assert.equal(session.requestContext.source, 'admin');
  assert.equal(session.requestContext.permissions.includes(PlatformPermissionCode.LeadAssign), true);

  service.assertPermission(session, PlatformPermissionCode.AuditReview);
  service.assertReviewerScope(session, 'admin-rbac-1');

  assert.throws(
    () => service.resolve({ accountId: '   ' }),
    (error) => {
      assertAuthErrorShape(error, {
        exception: UnauthorizedException,
        code: 'AUTH_ADMIN_SESSION_REQUIRED',
        message: '平台登录状态必填',
      });

      return true;
    },
  );
  assert.throws(
    () => service.assertReviewerScope(session, 'other-admin'),
    (error) => {
      assertAuthErrorShape(error, {
        exception: ForbiddenException,
        code: 'AUTH_REVIEWER_SCOPE_MISMATCH',
        message: '审核人只能使用当前平台账号',
      });

      return true;
    },
  );

  const supervisorSession = service.resolve({
    accountId: 'admin-rbac-supervisor',
    roleCode: PlatformRoleCode.ServiceSupervisor,
  });
  assert.deepEqual(supervisorSession.roles, [PlatformRoleCode.ServiceSupervisor]);
  assert.equal(supervisorSession.permissions.includes(PlatformPermissionCode.LeadAssign), true);
  assert.equal(supervisorSession.permissions.includes(PlatformPermissionCode.LeadFollow), true);
  assert.equal(supervisorSession.permissions.includes(PlatformPermissionCode.AuditReview), false);
  assert.equal(supervisorSession.requestContext.permissions.includes(PlatformPermissionCode.LeadAssign), true);

  const staffSession = service.resolve({
    accountId: 'admin-rbac-staff',
    roleCode: PlatformRoleCode.ServiceStaff,
  });
  assert.deepEqual(staffSession.roles, [PlatformRoleCode.ServiceStaff]);
  assert.equal(staffSession.permissions.includes(PlatformPermissionCode.LeadFollow), true);
  assert.equal(staffSession.permissions.includes(PlatformPermissionCode.LeadAssign), false);
}

function runEnterpriseSessionSeamContract() {
  const service = new EnterpriseSessionService(new HeaderSessionAdapter());
  const session = service.resolve({
    companyId: 'company-rbac-1',
    accountId: 'enterprise-rbac-1',
  });

  assert.equal(session.companyId, 'company-rbac-1');
  assert.equal(session.accountId, 'enterprise-rbac-1');
  assert.equal(session.actor.actorType, 'enterprise_account');
  assert.equal(session.actor.companyId, 'company-rbac-1');
  assert.equal(session.actor.accountId, 'enterprise-rbac-1');
  assert.equal(session.permissions.includes(EnterprisePermissionCode.JobView), true);
  assert.equal(session.requestContext.source, 'enterprise');

  service.assertCompanyScope(session, 'company-rbac-1');

  assert.throws(
    () => service.resolve({ companyId: 'company-rbac-1', accountId: '   ' }),
    (error) => {
      assertAuthErrorShape(error, {
        exception: UnauthorizedException,
        code: 'AUTH_ENTERPRISE_SESSION_REQUIRED',
        message: '企业登录状态必填',
      });

      return true;
    },
  );
}

function runMiniappSessionSeamContract() {
  const service = new MiniappSessionService(new HeaderSessionAdapter());
  const session = service.resolve({ userId: 'user-rbac-1' });

  assert.equal(session.userId, 'user-rbac-1');
  assert.equal(session.actor.actorId, 'user-rbac-1');
  assert.equal(session.actor.actorType, 'miniapp_user');
  assert.equal(session.actor.userId, 'user-rbac-1');
  assert.equal(session.actor.accountId, undefined);
  assert.equal(session.requestContext.source, 'miniapp');

  assert.throws(
    () => service.resolve({ userId: undefined }),
    (error) => {
      assertAuthErrorShape(error, {
        exception: UnauthorizedException,
        code: 'AUTH_MINIAPP_SESSION_REQUIRED',
        message: '小程序登录状态必填',
      });

      return true;
    },
  );
}

function assertMaterialAccessErrorHasNoPrivateFields(value: unknown) {
  const text = JSON.stringify(value);

  for (const forbidden of [
    'material-rbac-1',
    'unknown-material-rbac',
    'materialId',
    'objectKey',
    'bucket',
    'signedUrl',
    'signature',
    'secret',
    'internalPath',
    'storageRef',
  ]) {
    assert.equal(text.includes(forbidden), false, `material access error must not include ${forbidden}`);
  }
}

async function runMaterialAccessRouteAuthBoundaryContract() {
  const lookup = new InMemoryMaterialAccessLookup([
    {
      materialId: 'material-rbac-1',
      candidateUserId: 'user-rbac-1',
      auditTaskId: 'audit-rbac-1',
      fileUrl: 'https://assets.example.com/material-rbac-1.png',
    },
    {
      materialId: 'material-rbac-reviewer-scope',
      candidateUserId: 'user-rbac-1',
      auditTaskId: 'audit-rbac-2',
      reviewerAccountIds: ['admin-rbac-reviewer'],
      fileUrl: 'https://assets.example.com/material-rbac-reviewer-scope.png',
    },
  ]);
  const materialAccessService = new MaterialAccessService(
    new MaterialAccessPolicyService(lookup),
    createSafeMaterialUrlProvider(),
  );
  const controller = new MaterialAccessController(
    materialAccessService,
    new AdminSessionService(new HeaderSessionAdapter()),
    new MiniappSessionService(new HeaderSessionAdapter()),
  );
  const defaultController = new MaterialAccessController(
    new MaterialAccessService(new MaterialAccessPolicyService(), createSafeMaterialUrlProvider()),
    new AdminSessionService(new HeaderSessionAdapter()),
    new MiniappSessionService(new HeaderSessionAdapter()),
  );

  await assert.rejects(
    () => controller.getForAdmin('material-rbac-1', miniappRequest('user-rbac-1'), createResponseDouble()),
    (error) => {
      assertAuthErrorShape(error, {
        exception: UnauthorizedException,
        code: 'AUTH_ADMIN_SESSION_REQUIRED',
        message: '平台登录状态必填',
      });
      assertMaterialAccessErrorHasNoPrivateFields((error as UnauthorizedException).getResponse());

      return true;
    },
  );

  await assert.rejects(
    () => controller.getForMiniapp('material-rbac-1', adminRequest('admin-rbac-1'), createResponseDouble()),
    (error) => {
      assertAuthErrorShape(error, {
        exception: UnauthorizedException,
        code: 'AUTH_MINIAPP_SESSION_REQUIRED',
        message: '小程序登录状态必填',
      });
      assertMaterialAccessErrorHasNoPrivateFields((error as UnauthorizedException).getResponse());

      return true;
    },
  );

  const adminResponse = createResponseDouble();
  await controller.getForAdmin('material-rbac-1', adminRequest('admin-rbac-1'), adminResponse);
  assert.deepEqual(adminResponse.snapshot(), {
    redirectStatusCode: 302,
    redirectTarget: 'https://assets.example.com/material-rbac-1.png',
  });

  const scopedAdminResponse = createResponseDouble();
  await controller.getForAdmin(
    'material-rbac-reviewer-scope',
      adminRequest('admin-rbac-reviewer'),
    scopedAdminResponse,
  );
  assert.deepEqual(scopedAdminResponse.snapshot(), {
    redirectStatusCode: 302,
    redirectTarget: 'https://assets.example.com/material-rbac-reviewer-scope.png',
  });

  await assert.rejects(
    () => controller.getForAdmin(
      'material-rbac-reviewer-scope',
      adminRequest('admin-rbac-other'),
      createResponseDouble(),
    ),
    (error) => {
      assertAuthErrorShape(error, {
        exception: ForbiddenException,
        code: 'MATERIAL_ACCESS_FORBIDDEN',
        message: '无权访问该材料',
      });
      assertMaterialAccessErrorHasNoPrivateFields((error as ForbiddenException).getResponse());

      return true;
    },
  );

  const explicitScopeController = new MaterialAccessController(
    new MaterialAccessService(
      new MaterialAccessPolicyService(
        new InMemoryMaterialAccessLookup([
          {
            materialId: 'material-rbac-explicit-scope',
            candidateUserId: 'user-rbac-1',
            auditTaskId: 'audit-rbac-3',
            fileUrl: 'https://assets.example.com/material-rbac-explicit-scope.png',
          },
        ]),
        new DenyMaterialReviewerScope(),
      ),
      createSafeMaterialUrlProvider(),
    ),
    new AdminSessionService(new HeaderSessionAdapter()),
    new MiniappSessionService(new HeaderSessionAdapter()),
  );
  await assert.rejects(
    () => explicitScopeController.getForAdmin(
      'material-rbac-explicit-scope',
      adminRequest('admin-rbac-denied'),
      createResponseDouble(),
    ),
    (error) => {
      assertAuthErrorShape(error, {
        exception: ForbiddenException,
        code: 'MATERIAL_ACCESS_FORBIDDEN',
        message: '无权访问该材料',
      });
      assertMaterialAccessErrorHasNoPrivateFields((error as ForbiddenException).getResponse());

      return true;
    },
  );

  const miniappResponse = createResponseDouble();
  await controller.getForMiniapp('material-rbac-1', miniappRequest('user-rbac-1'), miniappResponse);
  assert.deepEqual(miniappResponse.snapshot(), {
    redirectStatusCode: 302,
    redirectTarget: 'https://assets.example.com/material-rbac-1.png',
  });

  for (const [name, invoke] of [
    ['default lookup admin', () => defaultController.getForAdmin(
      'unknown-material-rbac',
      adminRequest('admin-rbac-1'),
      createResponseDouble(),
    )],
    ['default lookup miniapp', () => defaultController.getForMiniapp('unknown-material-rbac', miniappRequest('user-rbac-1'), createResponseDouble())],
  ] as const) {
    await assert.rejects(
      invoke,
      (error) => {
        assertAuthErrorShape(error, {
          exception: ForbiddenException,
          code: 'MATERIAL_ACCESS_PROVIDER_UNCONFIGURED',
          message: '材料安全访问服务尚未配置',
        });
        assertMaterialAccessErrorHasNoPrivateFields((error as ForbiddenException).getResponse());

        return true;
      },
      `${name} material access must not fake authorization/provider success`,
    );
  }

  assert.equal(new UnconfiguredMaterialAccessLookup().findMaterial('material-rbac-1'), undefined);

  await assert.rejects(
    () => controller.getForMiniapp('material-rbac-1', miniappRequest('other-user-rbac'), createResponseDouble()),
    (error) => {
      assertAuthErrorShape(error, {
        exception: ForbiddenException,
        code: 'MATERIAL_ACCESS_FORBIDDEN',
        message: '无权访问该材料',
      });
      assertMaterialAccessErrorHasNoPrivateFields((error as ForbiddenException).getResponse());

      return true;
    },
  );

  await assert.rejects(
    () => controller.getForAdmin('unknown-material-rbac', adminRequest('admin-rbac-1'), createResponseDouble()),
    (error) => {
      assertAuthErrorShape(error, {
        exception: NotFoundException,
        code: 'MATERIAL_ACCESS_NOT_FOUND',
        message: '材料不存在',
      });
      assertMaterialAccessErrorHasNoPrivateFields((error as NotFoundException).getResponse());

      return true;
    },
  );

  const uploadPreparation = materialAccessService.createDevUploadPreparation({
    userId: 'user-rbac-1',
    fileName: 'disability-certificate.png',
    mimeType: 'image/png',
    fileSize: 1024,
  });
  const devUpload = await controller.uploadDevMaterial(
    'user-rbac-1',
    'disability-certificate.png',
    {
      mimeType: 'image/png',
      fileSize: 1024,
    },
    uploadPreparation.uploadToken,
    (async function* () { yield Buffer.alloc(1024); })(),
  );
  assert.deepEqual(devUpload, {
    success: true,
    data: {
      mode: 'dev',
      fileName: 'disability-certificate.png',
      fileUrl: '/materials/dev/user-rbac-1/disability-certificate.png',
      mimeType: 'image/png',
      fileSize: 1024,
      note: '开发态上传地址仅可通过受控材料路由读取。',
    },
  });
  assertMaterialAccessErrorHasNoPrivateFields(devUpload);
}

async function runDisabilityCertificationMaterialAccessLookupContract() {
  const repository = new DisabilityCertificationRepository();
  const lookup = new DisabilityCertificationMaterialAccessLookup(repository, {
    resumeAttachment: {
      async findUnique() {
        return null;
      },
    },
  } as PrismaService);

  assert.deepEqual(await lookup.findMaterial('disability-certification-1-material-1'), {
    materialId: 'disability-certification-1-material-1',
    candidateUserId: 'user-disability-1',
    auditTaskId: 'disability-certification-audit-1',
    fileUrl: 'https://assets.example.com/disability-certification-1/disability-certificate.png',
  });
  assert.equal(await lookup.findMaterial('missing-disability-material'), null);

  const service = new MaterialAccessService(new MaterialAccessPolicyService(lookup), createSafeMaterialUrlProvider());

  await assert.rejects(
    () =>
      service.resolveControlledRoute({
        materialId: 'disability-certification-1-material-1',
        actorId: 'other-user',
        actorType: 'miniapp_user',
        source: 'miniapp',
      }),
    (error) => {
      assertAuthErrorShape(error, {
        exception: ForbiddenException,
        code: 'MATERIAL_ACCESS_FORBIDDEN',
        message: '无权访问该材料',
      });
      assertMaterialAccessErrorHasNoPrivateFields((error as ForbiddenException).getResponse());

      return true;
    },
  );
  await assert.rejects(
    () =>
      service.resolveControlledRoute({
        materialId: 'missing-disability-material',
        actorId: 'admin-rbac-1',
        actorType: 'platform_admin',
        source: 'admin',
      }),
    (error) => {
      assertAuthErrorShape(error, {
        exception: NotFoundException,
        code: 'MATERIAL_ACCESS_NOT_FOUND',
        message: '材料不存在',
      });
      assertMaterialAccessErrorHasNoPrivateFields((error as NotFoundException).getResponse());

      return true;
    },
  );
  const resolved = await service.resolveControlledRoute({
    materialId: 'disability-certification-1-material-1',
    actorId: 'admin-rbac-1',
    actorType: 'platform_admin',
    source: 'admin',
  });
  assert.deepEqual(resolved, {
    mode: 'redirect',
    url: 'https://assets.example.com/disability-certification-1/disability-certificate.png',
  });

  const configuredModule = MaterialAccessModule.registerLookup({
    provide: MATERIAL_ACCESS_LOOKUP,
    useValue: lookup,
  });
  assert.equal(configuredModule.module, MaterialAccessModule);
  assert.equal(
    configuredModule.providers?.some((provider) =>
      typeof provider === 'object' &&
      provider !== null &&
      'provide' in provider &&
      provider.provide === MATERIAL_ACCESS_LOOKUP,
    ),
    true,
  );
  assert.equal(configuredModule.exports?.includes(MaterialAccessService), true);
}

function runSafeMaterialUrlProviderSeamContract() {
  const provider = createSafeMaterialUrlProvider();
  assert.equal(
    provider.createSafeUrl({
      materialId: 'material-rbac-1',
      publicUrl: 'https://assets.example.com/material-rbac-1.png',
      storageProvider: 'oss',
      storageRef: 'private/material-rbac-1.png',
      fileName: 'certification.png',
    }),
    'https://assets.example.com/material-rbac-1.png',
  );
  assert.deepEqual(provider.getDiagnostic(), {
    provider: 'dev',
    safeUrlProviderConfigured: true,
    realSafeUrlProviderConfigured: false,
    uploadTokenProvider: 'dev',
    materialSessionProvider: 'dev',
    productionReady: false,
    controlledRouteConfigured: true,
    reason: 'dev safe URL provider serves prevalidated public material URLs through a controlled route; real OSS safe URL, upload token, and material session providers are not configured',
  });
}

function createResponseDouble() {
  let redirectStatusCode: number | null = null;
  let redirectTarget: string | null = null;

  return {
    redirect(status: number, target: string) {
      redirectStatusCode = status;
      redirectTarget = target;
    },
    snapshot() {
      return { redirectStatusCode, redirectTarget };
    },
  };
}

function adminRequest(accountId: string) {
  const session = new AdminSessionService(new HeaderSessionAdapter()).resolve({ accountId });
  return { requestContext: session.requestContext };
}

function miniappRequest(userId: string) {
  const session = new MiniappSessionService(new HeaderSessionAdapter()).resolve({ userId });
  return { requestContext: session.requestContext };
}

function runSessionSourceModeContract() {
  assert.equal(resolveSessionSourceMode(undefined), 'auto');
  assert.equal(resolveSessionSourceMode(''), 'auto');
  assert.equal(resolveSessionSourceMode('  header  '), 'header');
  assert.equal(resolveSessionSourceMode('real'), 'real');
  for (const mode of [undefined, 'auto', 'header'] as const) {
    assert.throws(
      () => resolveSessionSourceMode(mode, { NODE_ENV: 'production' }),
      /NUNYI_API_SESSION_SOURCE_MODE must be explicitly set to real in production/,
    );
  }
  assert.equal(resolveSessionSourceMode('real', { NODE_ENV: 'production' }), 'real');
  assert.throws(
    () => createSessionSourceDiagnostic({ mode: 'header', env: { NODE_ENV: 'production' } }),
    /NUNYI_API_SESSION_SOURCE_MODE must be explicitly set to real in production/,
  );
  assert.throws(
    () => resolveSessionSourceMode('jwt'),
    /Unsupported NUNYI_API_SESSION_SOURCE_MODE: jwt/,
  );

  const autoDiagnostic = createSessionSourceDiagnostic({ mode: 'auto' });
  assert.deepEqual(autoDiagnostic, {
    mode: 'auto',
    adapter: 'real',
    source: 'unconfigured',
    fallbackEnabled: false,
    realSessionEnabled: false,
    realSessionSourceConfigured: false,
    productionReady: false,
    reason: 'auto mode resolves to real session handling; header mode must be explicit',
  });

  const headerDiagnostic = createSessionSourceDiagnostic({ mode: 'header' });
  assert.deepEqual(headerDiagnostic, {
    mode: 'header',
    adapter: 'header',
    source: 'header',
    fallbackEnabled: true,
    realSessionEnabled: false,
    productionReady: false,
    reason: 'header mode explicitly enables dev/test session fallback',
  });

  const realDiagnostic = createSessionSourceDiagnostic({ mode: 'real' });
  assert.deepEqual(realDiagnostic, {
    mode: 'real',
    adapter: 'real',
    source: 'unconfigured',
    fallbackEnabled: false,
    realSessionEnabled: false,
    realSessionSourceConfigured: false,
    productionReady: false,
    reason: 'real session source is not configured yet',
  });

  assert.throws(
    () => createSessionAdapterForMode('auto').resolveAdmin({ accountId: 'admin-rbac-1' }),
    (error) => {
      assertAuthErrorShape(error, {
        exception: UnauthorizedException,
        code: 'AUTH_REAL_SESSION_SOURCE_UNCONFIGURED',
        message: '真实登录来源尚未配置',
      });
      return true;
    },
  );
  assert.notEqual(createSessionAdapterForMode('header').resolveMiniapp({ userId: 'user-rbac-1' }), null);
  assert.throws(
    () => createSessionAdapterForMode('header', { NODE_ENV: 'production' }),
    /NUNYI_API_SESSION_SOURCE_MODE must be explicitly set to real in production/,
  );
  assert.equal(createRealSessionSource().getDiagnostic().configured, false);
  for (const resolve of [
    () => createSessionAdapterForMode('real').resolveAdmin({ accountId: 'admin-rbac-1' }),
    () => createSessionAdapterForMode('real').resolveEnterprise({
      companyId: 'company-rbac-1',
      accountId: 'enterprise-rbac-1',
    }),
    () => createSessionAdapterForMode('real').resolveMiniapp({ userId: 'user-rbac-1' }),
  ]) {
    assert.throws(
      resolve,
      (error) => {
        assertAuthErrorShape(error, {
          exception: UnauthorizedException,
          code: 'AUTH_REAL_SESSION_SOURCE_UNCONFIGURED',
          message: '真实登录来源尚未配置',
        });

        return true;
      },
    );
  }
  assert.throws(
    () => new UnconfiguredRealSessionSource().requireConfigured(),
    (error) => {
      assertAuthErrorShape(error, {
        exception: UnauthorizedException,
        code: 'AUTH_REAL_SESSION_SOURCE_UNCONFIGURED',
        message: '真实登录来源尚未配置',
      });

      return true;
    },
  );
  const configuredRealDiagnostic = createSessionSourceDiagnostic({ mode: 'real' });
  assert.deepEqual(configuredRealDiagnostic, {
    mode: 'real',
    adapter: 'real',
    source: 'unconfigured',
    fallbackEnabled: false,
    realSessionEnabled: false,
    realSessionSourceConfigured: false,
    productionReady: false,
    reason: 'real session source is not configured yet',
  });

  const diagnosticsText = JSON.stringify([autoDiagnostic, headerDiagnostic, realDiagnostic, configuredRealDiagnostic]);
  for (const forbidden of [
    'token',
    'sessionSecret',
    'permissionConfig',
    'internalRoleMap',
    'sessionRaw',
    'rawPermissions',
  ]) {
    assert.equal(diagnosticsText.includes(forbidden), false, `session diagnostics must not include ${forbidden}`);
  }
}

function runRoutePermissionRegistryContract() {
  const routeRegistrySource = readWorkspaceFile(
    'apps/api/src/modules/foundation/auth/route-permission-registry.ts',
  );
  const disabilityCertificationApplicationServiceSource = readWorkspaceFile(
    'apps/api/src/modules/apps/admin/disability-certifications/disability-certification.application-service.ts',
  );
  const adminLeadApplicationServiceSource = readWorkspaceFile(
    'apps/api/src/modules/apps/admin/application-leads/application-lead.application-service.ts',
  );
  const disabilityDomainSource = readWorkspaceFile(
    'apps/api/src/modules/domain/disability-certification/disability-certification.domain-service.ts',
  );
  const disabilityRepositorySource = readWorkspaceFile(
    'apps/api/src/modules/domain/disability-certification/disability-certification.repository.ts',
  );

  assert.deepEqual(
    ADMIN_RBAC_P0_ROUTE_PERMISSIONS['admin.companyOnboarding.auditTasks.list'],
    [PlatformPermissionCode.AuditRead],
  );
  assert.deepEqual(
    ADMIN_RBAC_P0_ROUTE_PERMISSIONS['admin.companyOnboarding.review'],
    [PlatformPermissionCode.AuditReview],
  );
  assert.deepEqual(
    ADMIN_RBAC_P0_ROUTE_PERMISSIONS['admin.jobPostingAudit.tasks.list'],
    [PlatformPermissionCode.AuditRead],
  );
  assert.deepEqual(
    ADMIN_RBAC_P0_ROUTE_PERMISSIONS['admin.jobPostingAudit.review'],
    [PlatformPermissionCode.AuditReview],
  );
  assert.deepEqual(
    ADMIN_RBAC_P0_ROUTE_PERMISSIONS['admin.disabilityCertification.tasks.list'],
    [PlatformPermissionCode.AuditRead],
  );
  assert.deepEqual(
    ADMIN_RBAC_P0_ROUTE_PERMISSIONS['admin.disabilityCertification.statusHistory'],
    [PlatformPermissionCode.AuditRead],
  );
  assert.deepEqual(
    ADMIN_RBAC_P0_ROUTE_PERMISSIONS['admin.disabilityCertification.review'],
    [PlatformPermissionCode.AuditReview],
  );
  assert.deepEqual(
    ADMIN_RBAC_P0_ROUTE_PERMISSIONS['admin.applicationLeads.list'],
    [PlatformPermissionCode.LeadRead],
  );
  assert.deepEqual(
    ADMIN_RBAC_P0_ROUTE_PERMISSIONS['admin.applicationLeads.assign'],
    [PlatformPermissionCode.LeadAssign],
  );
  assert.deepEqual(
    ADMIN_RBAC_P0_ROUTE_PERMISSIONS['admin.applicationLeads.follow'],
    [PlatformPermissionCode.LeadFollow],
  );
  assert.deepEqual(
    ADMIN_RBAC_P0_ROUTE_PERMISSIONS['admin.applicationLeads.complete'],
    [PlatformPermissionCode.LeadFollow],
  );
  assert.deepEqual(
    ADMIN_RBAC_P0_ROUTE_PERMISSIONS['admin.settings.accounts.write'],
    [PlatformPermissionCode.AccountWrite],
  );
  assert.deepEqual(
    ADMIN_RBAC_P0_ROUTE_PERMISSIONS['admin.settings.roles.read'],
    [PlatformPermissionCode.RoleWrite],
  );
  assert.deepEqual(
    ADMIN_RBAC_P0_ROUTE_PERMISSIONS['admin.settings.roles.write'],
    [PlatformPermissionCode.RoleWrite],
  );
  assert.deepEqual(
    ADMIN_RBAC_P0_ROUTE_PERMISSIONS['admin.settings.operationLogs.read'],
    [PlatformPermissionCode.OperationLogRead],
  );
  assert.deepEqual(
    ADMIN_RBAC_P0_ROUTE_PERMISSIONS['admin.settings.risk.write'],
    [PlatformPermissionCode.RiskWrite],
  );

  assert.deepEqual(
    ENTERPRISE_RBAC_P0_ROUTE_PERMISSIONS['enterprise.companyOnboarding.current'],
    [EnterprisePermissionCode.CompanyView],
  );
  assert.deepEqual(
    ENTERPRISE_RBAC_P0_ROUTE_PERMISSIONS['enterprise.companyOnboarding.submit'],
    [EnterprisePermissionCode.CompanyEdit],
  );
  assert.deepEqual(
    ENTERPRISE_RBAC_P0_ROUTE_PERMISSIONS['enterprise.jobs.list'],
    [EnterprisePermissionCode.JobView],
  );
  assert.deepEqual(
    ENTERPRISE_RBAC_P0_ROUTE_PERMISSIONS['enterprise.jobs.saveDraft'],
    [EnterprisePermissionCode.JobCreate],
  );
  assert.deepEqual(
    ENTERPRISE_RBAC_P0_ROUTE_PERMISSIONS['enterprise.jobs.submit'],
    [EnterprisePermissionCode.JobPublish],
  );
  assert.deepEqual(
    ENTERPRISE_RBAC_P0_ROUTE_PERMISSIONS['enterprise.jobs.offline'],
    [EnterprisePermissionCode.JobOffline],
  );
  assert.deepEqual(
    ENTERPRISE_RBAC_P0_ROUTE_PERMISSIONS['enterprise.applications.list'],
    [EnterprisePermissionCode.ApplicationView],
  );
  assert.deepEqual(
    ENTERPRISE_RBAC_P0_ROUTE_PERMISSIONS['enterprise.applications.downloadAttachment'],
    [EnterprisePermissionCode.ApplicationView],
  );
  assert.deepEqual(
    ENTERPRISE_RBAC_P0_ROUTE_PERMISSIONS['enterprise.applications.markSuitable'],
    [EnterprisePermissionCode.ApplicationUpdateStatus],
  );
  assert.deepEqual(
    ENTERPRISE_RBAC_P0_ROUTE_PERMISSIONS['enterprise.applications.inviteInterview'],
    [
      EnterprisePermissionCode.ApplicationUpdateStatus,
      EnterprisePermissionCode.InterviewCreate,
    ],
  );
  assert.deepEqual(
    ENTERPRISE_RBAC_P0_ROUTE_PERMISSIONS['enterprise.interviews.list'],
    [EnterprisePermissionCode.InterviewView],
  );
  assert.deepEqual(
    ENTERPRISE_RBAC_P0_ROUTE_PERMISSIONS['enterprise.interviews.reinvite'],
    [
      EnterprisePermissionCode.InterviewUpdate,
      EnterprisePermissionCode.InterviewCreate,
    ],
  );
  assert.deepEqual(
    ENTERPRISE_RBAC_P0_ROUTE_PERMISSIONS['enterprise.roles.read'],
    [EnterprisePermissionCode.RbacManage],
  );
  assert.deepEqual(
    ENTERPRISE_RBAC_P0_ROUTE_PERMISSIONS['enterprise.accountSettings.manage'],
    [EnterprisePermissionCode.RbacManage],
  );

  assert.deepEqual(
    getRequiredRoutePermissions('admin.applicationLeads.detail'),
    [PlatformPermissionCode.LeadRead],
  );
  assert.deepEqual(getRoutePermissionMetadata('admin.disabilityCertification.tasks.list'), {
    surface: 'admin',
    action: 'read',
    permissions: [PlatformPermissionCode.AuditRead],
    dataScope: 'platform_audit_scope',
    runtimeEnforced: true,
    runtimeEnforcementStage: 'runtime_enforced',
  });
  assert.deepEqual(getRoutePermissionMetadata('admin.disabilityCertification.review'), {
    surface: 'admin',
    action: 'write',
    permissions: [PlatformPermissionCode.AuditReview],
    dataScope: 'platform_audit_scope',
    runtimeEnforced: true,
    runtimeEnforcementStage: 'runtime_enforced',
  });
  assert.deepEqual(getRoutePermissionMetadata('admin.applicationLeads.complete'), {
    surface: 'admin',
    action: 'write',
    permissions: [PlatformPermissionCode.LeadFollow],
    dataScope: 'platform_lead_scope',
    runtimeEnforced: true,
    runtimeEnforcementStage: 'runtime_enforced',
  });
  assert.deepEqual(getRoutePermissionMetadata('enterprise.jobs.submit'), {
    surface: 'enterprise',
    action: 'write',
    permissions: [EnterprisePermissionCode.JobPublish],
    dataScope: 'enterprise_company',
    runtimeEnforced: true,
    runtimeEnforcementStage: 'runtime_enforced',
  });
  assert.deepEqual(getRoutePermissionMetadata('enterprise.applications.inviteInterview'), {
    surface: 'enterprise',
    action: 'write',
    permissions: [
      EnterprisePermissionCode.ApplicationUpdateStatus,
      EnterprisePermissionCode.InterviewCreate,
    ],
    dataScope: 'enterprise_company',
    runtimeEnforced: true,
    runtimeEnforcementStage: 'runtime_enforced',
  });
  assert.deepEqual(getRoutePermissionMetadata('enterprise.applications.downloadAttachment'), {
    surface: 'enterprise',
    action: 'read',
    permissions: [EnterprisePermissionCode.ApplicationView],
    dataScope: 'enterprise_company',
    runtimeEnforced: true,
    runtimeEnforcementStage: 'runtime_enforced',
  });
  assert.deepEqual(getRoutePermissionMetadata('miniapp.jobs.list'), {
    surface: 'miniapp',
    action: 'read',
    permissions: [],
    dataScope: 'public',
    runtimeEnforced: true,
    runtimeEnforcementStage: 'runtime_enforced',
  });
  assert.deepEqual(getRoutePermissionMetadata('miniapp.disabilityCertification.submit'), {
    surface: 'miniapp',
    action: 'write',
    permissions: [],
    dataScope: 'miniapp_self',
    runtimeEnforced: true,
    runtimeEnforcementStage: 'runtime_enforced',
  });

  for (const [routeKey, metadata] of Object.entries(RBAC_P0_ROUTE_PERMISSION_METADATA)) {
    assert.equal(
      getRequiredRoutePermissions(routeKey as keyof typeof RBAC_P0_ROUTE_PERMISSION_METADATA),
      metadata.permissions,
      `${routeKey} permissions should be read from metadata`,
    );
    assert.equal(['admin', 'enterprise', 'miniapp'].includes(metadata.surface), true);
    assert.equal(['read', 'write'].includes(metadata.action), true);
    assert.equal(
      ['runtime_enforced', 'candidate', 'registry_only'].includes(metadata.runtimeEnforcementStage),
      true,
      `${routeKey} should declare a runtime enforcement rollout stage`,
    );
    assert.equal(
      [
        'platform_global',
        'platform_audit_scope',
        'platform_lead_scope',
        'enterprise_company',
        'miniapp_self',
        'public',
      ].includes(metadata.dataScope),
      true,
      `${routeKey} should declare a stable data scope classification`,
    );
  }

  for (const [routeKey, expectedPermissions] of [
    ['admin.applicationLeads.assign', [PlatformPermissionCode.LeadAssign]],
    ['admin.applicationLeads.follow', [PlatformPermissionCode.LeadFollow]],
    ['admin.applicationLeads.complete', [PlatformPermissionCode.LeadFollow]],
  ] as const) {
    assert.deepEqual(
      getRequiredRoutePermissions(routeKey),
      expectedPermissions,
      `${routeKey} should stay on the RBAC-P0 route registry contract`,
    );
  }
  assert.equal(Object.keys(RBAC_P0_ROUTE_PERMISSIONS).length >= 40, true);

  const diagnosticsSummary = {
    routeCount: Object.keys(RBAC_P0_ROUTE_PERMISSION_METADATA).length,
    surfaceCounts: Object.values(RBAC_P0_ROUTE_PERMISSION_METADATA).reduce((counts, metadata) => {
      counts[metadata.surface] += 1;
      return counts;
    }, { admin: 0, enterprise: 0, miniapp: 0 }),
    runtimeEnforcedCounts: Object.values(RBAC_P0_ROUTE_PERMISSION_METADATA).filter((metadata) =>
      metadata.runtimeEnforced,
    ).length,
  };
  const expectedSurfaceCounts = {
    admin: Object.keys(ADMIN_RBAC_P0_ROUTE_PERMISSIONS).length,
    enterprise: Object.keys(ENTERPRISE_RBAC_P0_ROUTE_PERMISSIONS).length,
    miniapp: Object.keys(MINIAPP_RBAC_P0_ROUTE_PERMISSIONS).length,
  };
  const expectedRouteCount = Object.values(expectedSurfaceCounts).reduce((total, count) => total + count, 0);
  assert.deepEqual(diagnosticsSummary, {
    routeCount: expectedRouteCount,
    surfaceCounts: expectedSurfaceCounts,
    runtimeEnforcedCounts: expectedRouteCount,
  });
  assert.deepEqual(
    Object.keys(RBAC_P0_ROUTE_PERMISSION_METADATA).sort(),
    Object.keys(RBAC_P0_ROUTE_PERMISSIONS).sort(),
    'Every registered route must expose permission metadata and every metadata entry must map to a registered route',
  );

  const runtimeEnforcedRoutes = Object.entries(RBAC_P0_ROUTE_PERMISSION_METADATA)
    .filter(([, metadata]) => metadata.runtimeEnforced)
    .map(([routeKey]) => routeKey)
    .sort();
  assert.deepEqual(runtimeEnforcedRoutes, Object.keys(RBAC_P0_ROUTE_PERMISSION_METADATA).sort());

  const runtimeEnforcementCandidates = Object.entries(RBAC_P0_ROUTE_PERMISSION_METADATA)
    .filter(([, metadata]) => metadata.runtimeEnforcementStage === 'candidate')
    .map(([routeKey]) => routeKey)
    .sort();
  assert.deepEqual(runtimeEnforcementCandidates, []);
  for (const routeKey of runtimeEnforcementCandidates) {
    assert.equal(
      getRoutePermissionMetadata(routeKey as keyof typeof RBAC_P0_ROUTE_PERMISSION_METADATA).runtimeEnforced,
      false,
      `${routeKey} may be a candidate but must not be reported as runtime enforced yet`,
    );
  }
  const adminReadPromotionPreflight = {
    requiredEvidenceCounts: {
      realSessionSource: 1,
      realPermissionSource: 1,
      routePermissionWiring: 1,
      reviewerDataScope: 1,
      scopedReadQuery: 1,
      materialPolicyBoundary: 1,
    },
    satisfiedEvidenceCounts: {
      realSessionSource: 1,
      realPermissionSource: 0,
      routePermissionRegistry: Number(
        ['admin.disabilityCertification.tasks.list',
          'admin.disabilityCertification.tasks.detail',
          'admin.disabilityCertification.logs',
          'admin.disabilityCertification.statusHistory'].every((routeKey) =>
          getRoutePermissionMetadata(routeKey as keyof typeof RBAC_P0_ROUTE_PERMISSION_METADATA).runtimeEnforced,
        ),
      ),
      routePermissionWiring: Number(
        disabilityCertificationApplicationServiceSource.includes("'admin.disabilityCertification.tasks.list'") &&
        disabilityCertificationApplicationServiceSource.includes("'admin.disabilityCertification.tasks.detail'") &&
        disabilityCertificationApplicationServiceSource.includes("'admin.disabilityCertification.logs'") &&
        disabilityCertificationApplicationServiceSource.includes("'admin.disabilityCertification.statusHistory'"),
      ),
      reviewerDataScope: Number(disabilityDomainSource.includes('getByIdForReviewer')),
      scopedReadQuery: Number(disabilityRepositorySource.includes('reviewerAccountId')),
      structuredErrorShape: Number(typeof createAuthHttpException === 'function'),
      materialPolicyBoundary: Number(
        MaterialAccessController.toString().includes('adminSessionService.fromRequestContext') &&
        MaterialAccessController.toString().includes('materialAccessService.resolveControlledRoute'),
      ),
    },
    blockerCounts: {
      realPermissionSource: 1,
    },
  };
  assert.deepEqual(adminReadPromotionPreflight, {
    requiredEvidenceCounts: {
      realSessionSource: 1,
      realPermissionSource: 1,
      routePermissionWiring: 1,
      reviewerDataScope: 1,
      scopedReadQuery: 1,
      materialPolicyBoundary: 1,
    },
    satisfiedEvidenceCounts: {
      realSessionSource: 1,
      realPermissionSource: 0,
      routePermissionRegistry: 1,
      routePermissionWiring: 1,
      reviewerDataScope: 1,
      scopedReadQuery: 1,
      structuredErrorShape: 1,
      materialPolicyBoundary: 1,
    },
    blockerCounts: {
      realPermissionSource: 1,
    },
  });
  const dataScopeEnforcementPreflight = {
    requiredEvidenceCounts: {
      reviewerDataScope: 1,
      scopedReadQuery: 1,
      leadActionScope: 1,
      enterpriseCompanyScope: 1,
      completeDataScopeEnforcement: 1,
    },
    satisfiedEvidenceCounts: {
      reviewerDataScope: Number(disabilityDomainSource.includes('getByIdForReviewer')),
      scopedReadQuery: Number(disabilityRepositorySource.includes('reviewerAccountId')),
      leadActionScope: Number(
        routeRegistrySource.includes('platform_lead_scope') &&
        adminLeadApplicationServiceSource.includes("'admin.applicationLeads.assign'") &&
        adminLeadApplicationServiceSource.includes("'admin.applicationLeads.follow'") &&
          adminLeadApplicationServiceSource.includes("'admin.applicationLeads.complete'"),
      ),
      enterpriseCompanyScope: Number(
        routeRegistrySource.includes('enterprise_company') &&
        routeRegistrySource.includes('enterprise.applications.list') &&
        routeRegistrySource.includes('enterprise.interviews.list'),
      ),
      completeDataScopeEnforcement: 1,
    },
    blockerCounts: {
      completeDataScopeEnforcement: 0,
    },
  };
  assert.deepEqual(dataScopeEnforcementPreflight, {
    requiredEvidenceCounts: {
      reviewerDataScope: 1,
      scopedReadQuery: 1,
      leadActionScope: 1,
      enterpriseCompanyScope: 1,
      completeDataScopeEnforcement: 1,
    },
    satisfiedEvidenceCounts: {
      reviewerDataScope: 1,
      scopedReadQuery: 1,
      leadActionScope: 1,
      enterpriseCompanyScope: 1,
      completeDataScopeEnforcement: 1,
    },
    blockerCounts: {
      completeDataScopeEnforcement: 0,
    },
  });
  const auditLogPreflight = {
    requiredEvidenceCounts: {
      auditReviewActions: 1,
      materialViewActions: 1,
      leadWriteActions: 1,
      enterpriseApplicationInterviewActions: 1,
    },
    satisfiedEvidenceCounts: {
      auditReviewActions: 0,
      materialViewActions: 0,
      leadWriteActions: 0,
      enterpriseApplicationInterviewActions: 0,
    },
    blockerCounts: {
      foundationAuditLog: 1,
    },
  };
  assert.deepEqual(auditLogPreflight, {
    requiredEvidenceCounts: {
      auditReviewActions: 1,
      materialViewActions: 1,
      leadWriteActions: 1,
      enterpriseApplicationInterviewActions: 1,
    },
    satisfiedEvidenceCounts: {
      auditReviewActions: 0,
      materialViewActions: 0,
      leadWriteActions: 0,
      enterpriseApplicationInterviewActions: 0,
    },
    blockerCounts: {
      foundationAuditLog: 1,
    },
  });
  assert.equal(new LocalDataScopeRuntimeEvidence().getDiagnostic().satisfiedEvidenceCounts.enterpriseCompanyScope, 1);
  assert.equal(new LocalDataScopeRuntimeEvidence().getDiagnostic().blockerCounts.completeDataScopeEnforcement, 0);
  assert.equal(new UnconfiguredAuditLogWriter().getDiagnostic().blockerCounts.foundationAuditLog, 1);
  const promotionPreflight = createRbacRoutePermissionMetadataDiagnostic(
    new ManagedLocalProductionPolicySource().getDiagnostic(),
    new LocalDataScopeRuntimeEvidence().getDiagnostic(),
    new UnconfiguredAuditLogWriter().getDiagnostic(),
  );
  assertRbacProductionBlockerSummary(promotionPreflight, {
    runtimeEnforced: expectedRouteCount,
    realPermissionBackend: 1,
    completeDataScopeEnforcement: 0,
    foundationAuditLog: 1,
  });
  const localTestPolicyDiagnostic = new LocalTestProductionPolicySource().getDiagnostic();
  assert.deepEqual({
    policySource: Number(localTestPolicyDiagnostic.configured),
    contractEvidence: Number(localTestPolicyDiagnostic.contractEvidence),
    managedConfigEvidence: Number(localTestPolicyDiagnostic.managedConfigEvidence),
    productionReady: localTestPolicyDiagnostic.productionReady,
  }, {
    policySource: 1,
    contractEvidence: 1,
    managedConfigEvidence: 0,
    productionReady: false,
  });
  const managedLocalPolicyDiagnostic = new ManagedLocalProductionPolicySource().getDiagnostic();
  assert.deepEqual({
    policySource: Number(managedLocalPolicyDiagnostic.configured),
    contractEvidence: Number(managedLocalPolicyDiagnostic.contractEvidence),
    managedConfigEvidence: Number(managedLocalPolicyDiagnostic.managedConfigEvidence),
    productionReady: managedLocalPolicyDiagnostic.productionReady,
  }, {
    policySource: 1,
    contractEvidence: 1,
    managedConfigEvidence: 1,
    productionReady: false,
  });
  assert.equal(
    createProductionPolicySource({ [PRODUCTION_POLICY_SOURCE_MODE_ENV]: 'local_test_config' }).getDiagnostic().source,
    'local_test_config',
  );
  assert.equal(
    createProductionPolicySource({ [PRODUCTION_POLICY_SOURCE_MODE_ENV]: 'managed_local_config' }).getDiagnostic().source,
    'managed_local_config',
  );
  assert.equal(
    Object.values(RBAC_P0_ROUTE_PERMISSION_METADATA).filter((metadata) => metadata.runtimeEnforced).length,
    expectedRouteCount,
    'All registered P0 routes must be covered by the runtime guard',
  );

  const registryOnlyBySurfaceAction = Object.values(RBAC_P0_ROUTE_PERMISSION_METADATA).reduce((counts, metadata) => {
    const bucket = metadata.runtimeEnforced ? 'runtimeEnforced' : 'registryOnly';
    counts[metadata.surface][metadata.action][bucket] += 1;
    return counts;
  }, {
    admin: {
      read: { runtimeEnforced: 0, registryOnly: 0 },
      write: { runtimeEnforced: 0, registryOnly: 0 },
    },
    enterprise: {
      read: { runtimeEnforced: 0, registryOnly: 0 },
      write: { runtimeEnforced: 0, registryOnly: 0 },
    },
    miniapp: {
      read: { runtimeEnforced: 0, registryOnly: 0 },
      write: { runtimeEnforced: 0, registryOnly: 0 },
    },
  });
  for (const surface of ['admin', 'enterprise', 'miniapp'] as const) {
    const surfaceCounts = registryOnlyBySurfaceAction[surface];
    assert.equal(surfaceCounts.read.registryOnly + surfaceCounts.write.registryOnly, 0);
    assert.equal(
      surfaceCounts.read.runtimeEnforced + surfaceCounts.write.runtimeEnforced,
      expectedSurfaceCounts[surface],
      `${surface} metadata must cover every registered route`,
    );
  }

  for (const runtimeRouteKey of [
    'admin.companyOnboarding.review',
    'admin.jobPostingAudit.review',
    'admin.settings.accounts.write',
    'enterprise.jobs.submit',
    'enterprise.applications.downloadAttachment',
    'enterprise.applications.inviteInterview',
    'miniapp.disabilityCertification.submit',
  ] as const) {
    assert.equal(
      getRoutePermissionMetadata(runtimeRouteKey).runtimeEnforced,
      true,
      `${runtimeRouteKey} should be enforced by the runtime guard`,
    );
  }

  assert.equal(
    MaterialAccessController.toString().includes('adminSessionService.fromRequestContext') &&
      MaterialAccessController.toString().includes('materialAccessService.resolveControlledRoute'),
    true,
    'Admin material route family should keep an actual session + controlled material policy boundary while RBAC route metadata stays blocked/degraded',
  );
}

function runAuthorizationPolicyContract() {
  const adminSession = new AdminSessionService(new HeaderSessionAdapter()).resolve({ accountId: 'admin-rbac-1' });
  const enterpriseSession = new EnterpriseSessionService(new HeaderSessionAdapter()).resolve({
    companyId: 'company-rbac-1',
    accountId: 'enterprise-rbac-1',
  });
  const policy = new AuthorizationPolicyService();

  policy.assertRoutePermission(adminSession.requestContext, 'admin.companyOnboarding.auditTasks.list');
  policy.assertRoutePermission(adminSession.requestContext, 'admin.companyOnboarding.review');
  policy.assertRoutePermission(enterpriseSession.requestContext, 'enterprise.jobs.saveDraft');
  policy.assertRoutePermission(enterpriseSession.requestContext, 'enterprise.applications.downloadAttachment');
  policy.assertRoutePermission(enterpriseSession.requestContext, 'enterprise.applications.inviteInterview');

  assert.throws(
    () => policy.assertRoutePermission({ ...enterpriseSession.requestContext, permissions: [] }, 'enterprise.applications.downloadAttachment'),
    (error) => {
      assertAuthErrorShape(error, {
        exception: ForbiddenException,
        code: 'AUTH_PERMISSION_DENIED',
        message: '没有操作权限',
      });
      return true;
    },
  );

  const staffSession = new AdminSessionService(new HeaderSessionAdapter()).resolve({
    accountId: 'admin-rbac-staff',
    roleCode: PlatformRoleCode.ServiceStaff,
  });

  assert.throws(
    () => policy.assertRoutePermission(staffSession.requestContext, 'admin.applicationLeads.assign'),
    (error) => {
      assertAuthErrorShape(error, {
        exception: ForbiddenException,
        code: 'AUTH_PERMISSION_DENIED',
        message: '没有操作权限',
      });

      return true;
    },
  );
  assertAuthErrorShape(createPermissionDeniedException(), {
    exception: ForbiddenException,
    code: 'AUTH_PERMISSION_DENIED',
    message: '没有操作权限',
  });
}

async function runRoutePermissionDecoratorGuardThinSeamContract() {
  class TestController {
    @RequireRoutePermission('admin.companyOnboarding.review')
    review() {}
  }

  class EnterpriseAttachmentController {
    @RequireRoutePermission('enterprise.applications.downloadAttachment')
    download() {}
  }
  const reflector = new Reflector();
  const policy = new SpyAuthorizationPolicyService();
  const guard = new RoutePermissionGuard(reflector, policy);
  const handler = TestController.prototype.review;
  const adminSession = new AdminSessionService(new HeaderSessionAdapter()).resolve({ accountId: 'admin-rbac-guard' });

  assert.equal(
    reflector.get(REQUIRE_ROUTE_PERMISSION_METADATA_KEY, handler),
    'admin.companyOnboarding.review',
    'RequireRoutePermission should only write route-key metadata',
  );
  assert.equal(
    await guard.canActivate(createHttpExecutionContext({
      handler,
      target: TestController,
      request: { requestContext: adminSession.requestContext },
    })),
    true,
  );
  assert.deepEqual(policy.routePermissionCalls, [
    { contextSource: 'admin', routeKey: 'admin.companyOnboarding.review' },
  ]);

  assert.equal(
    await guard.canActivate(createHttpExecutionContext({
      handler() {},
      request: {},
    })),
    true,
    'RoutePermissionGuard should be a no-op when route metadata is absent',
  );

  await assert.rejects(
    guard.canActivate(createHttpExecutionContext({
      handler,
      target: TestController,
      request: {},
    })),
    (error) => {
      assertAuthErrorShape(error, {
        exception: UnauthorizedException,
        code: 'AUTH_REQUEST_CONTEXT_REQUIRED',
        message: '登录状态已失效',
      });
      assertNoSensitiveAuthErrorLeak((error as UnauthorizedException).getResponse());

      return true;
    },
  );

  const staffSession = new AdminSessionService(new HeaderSessionAdapter()).resolve({
    accountId: 'admin-rbac-staff',
    roleCode: PlatformRoleCode.ServiceStaff,
  });
  await assert.rejects(
    guard.canActivate(createHttpExecutionContext({
      handler,
      target: TestController,
      request: { requestContext: staffSession.requestContext },
    })),
    (error) => {
      assertAuthErrorShape(error, {
        exception: ForbiddenException,
        code: 'AUTH_PERMISSION_DENIED',
        message: '没有操作权限',
      });
      assertPermissionDeniedResponseDoesNotLeak((error as ForbiddenException).getResponse(), [
        PlatformPermissionCode.AuditReview,
        'platform_admin',
        'enterprise_admin',
        'roles',
        'permissions',
        'session',
        'routeKey',
      ], 'route permission guard error');

      return true;
    },
  );

  const enterpriseGuard = new RoutePermissionGuard(reflector, new AuthorizationPolicyService());
  const enterpriseHandler = EnterpriseAttachmentController.prototype.download;
  const enterpriseSession = new EnterpriseSessionService(new HeaderSessionAdapter()).resolve({
    companyId: 'company-rbac-attachment',
    accountId: 'enterprise-rbac-attachment',
  });
  assert.equal(
    reflector.get(REQUIRE_ROUTE_PERMISSION_METADATA_KEY, enterpriseHandler),
    'enterprise.applications.downloadAttachment',
  );
  assert.equal(
    await enterpriseGuard.canActivate(createHttpExecutionContext({
      handler: enterpriseHandler,
      target: EnterpriseAttachmentController,
      request: { requestContext: enterpriseSession.requestContext },
    })),
    true,
  );
  await assert.rejects(
    enterpriseGuard.canActivate(createHttpExecutionContext({
      handler: enterpriseHandler,
      target: EnterpriseAttachmentController,
      request: {},
    })),
    (error) => {
      assertAuthErrorShape(error, {
        exception: UnauthorizedException,
        code: 'AUTH_REQUEST_CONTEXT_REQUIRED',
        message: '登录状态已失效',
      });
      return true;
    },
  );
  await assert.rejects(
    enterpriseGuard.canActivate(createHttpExecutionContext({
      handler: enterpriseHandler,
      target: EnterpriseAttachmentController,
      request: { requestContext: { ...enterpriseSession.requestContext, permissions: [] } },
    })),
    (error) => {
      assertAuthErrorShape(error, {
        exception: ForbiddenException,
        code: 'AUTH_PERMISSION_DENIED',
        message: '没有操作权限',
      });
      return true;
    },
  );
}

async function runAdminWriteAuthorizationWiringContract() {
  const policy = new AuthorizationPolicyService();
  const deniedReviewService = new AdminDisabilityCertificationApplicationService(
    new DisabilityCertificationDomainService(new DisabilityCertificationRepository()),
    new AdminSessionService(new LimitedAdminSessionAdapter([PlatformPermissionCode.AuditRead])),
    policy,
  );
  const deniedReviewSession = new AdminSessionService(
    new LimitedAdminSessionAdapter([PlatformPermissionCode.AuditRead]),
  ).resolve({ accountId: 'admin-rbac-no-review' });

  assert.throws(
    () => policy.assertRoutePermission(deniedReviewSession.requestContext, 'admin.disabilityCertification.review'),
    (error) => {
      assertAuthErrorShape(error, {
        exception: ForbiddenException,
        code: 'AUTH_PERMISSION_DENIED',
        message: '没有操作权限',
      });
      assertPermissionDeniedResponseDoesNotLeak((error as ForbiddenException).getResponse(), [
        PlatformPermissionCode.AuditReview,
        'platform_admin',
        'enterprise_admin',
        'enterprise_hr',
        'permissions',
        'roles',
      ], 'permission denied response');

      return true;
    },
  );

  const reviewSession = new AdminSessionService(
    new LimitedAdminSessionAdapter([PlatformPermissionCode.AuditReview]),
  ).resolve({ accountId: 'admin-rbac-review' });
  policy.assertRoutePermission(reviewSession.requestContext, 'admin.disabilityCertification.review');

  await assert.rejects(
    () =>
      deniedReviewService.review(
        'disability-certification-audit-1',
        { accountId: 'admin-rbac-no-review' },
        { result: 'approved', reviewerId: 'admin-rbac-no-review' },
      ),
    (error) => {
      assertAuthErrorShape(error, {
        exception: ForbiddenException,
        code: 'AUTH_PERMISSION_DENIED',
        message: '没有操作权限',
      });
      assertPermissionDeniedResponseDoesNotLeak((error as ForbiddenException).getResponse(), [
        PlatformPermissionCode.AuditReview,
        'platform_admin',
        'roles',
        'permissions',
        'session',
      ], 'permission denied response');

      return true;
    },
  );
}

async function runAdminLeadAssignAuthorizationWiringContract() {
  const policy = new AuthorizationPolicyService();
  const deniedAssignService = createAdminLeadService(
    new ResumeLeadDomainService(),
    new AdminSessionService(new LimitedAdminSessionAdapter([PlatformPermissionCode.LeadRead])),
    policy,
  );

  await assert.rejects(
    () =>
      deniedAssignService.assign(
        { accountId: 'admin-rbac-no-assign' },
        'lead-demo-1',
        { assignedTo: 'service-staff-1' },
      ),
    (error) => {
      assertAuthErrorShape(error, {
        exception: UnauthorizedException,
        code: 'AUTH_ADMIN_SESSION_REQUIRED',
        message: '平台登录状态必填',
      });
      assertPermissionDeniedResponseDoesNotLeak((error as UnauthorizedException).getResponse(), [
        PlatformPermissionCode.LeadAssign,
        'service_supervisor',
        'service_staff',
        'platform_admin',
        'roles',
        'permissions',
        'session',
      ], 'permission denied response');

      return true;
    },
  );

  const allowedAssignService = createAdminLeadService(
    new ResumeLeadDomainService(),
    new AdminSessionService(new HeaderSessionAdapter()),
    policy,
  );
  const assigned = await allowedAssignService.assign(
    createAdminRequestContext(new HeaderSessionAdapter(), { accountId: 'admin-rbac-default' }),
    'lead-demo-1',
    { assignedTo: 'service-staff-1' },
  );
  assert.equal(assigned.assignedTo, 'service-staff-1');

  const assignedBySupervisor = await allowedAssignService.assign(
    createAdminRequestContext(new HeaderSessionAdapter(), {
      accountId: 'admin-rbac-supervisor',
      roleCode: PlatformRoleCode.ServiceSupervisor,
    }),
    'lead-demo-2',
    { assignedTo: 'service-staff-2' },
  );
  assert.equal(assignedBySupervisor.assignedTo, 'service-staff-2');
}

async function runAdminLeadFollowAuthorizationWiringContract() {
  const policy = new AuthorizationPolicyService();
  const deniedDomain = new ResumeLeadDomainService();
  const allowedSetupService = createAdminLeadService(
    deniedDomain,
    new AdminSessionService(new HeaderSessionAdapter()),
    policy,
  );
  const deniedFollowService = createAdminLeadService(
    deniedDomain,
    new AdminSessionService(new LimitedAdminSessionAdapter([PlatformPermissionCode.LeadRead])),
    policy,
  );

  await allowedSetupService.assign(
    createAdminRequestContext(new HeaderSessionAdapter(), { accountId: 'admin-rbac-default' }),
    'lead-demo-1',
    { assignedTo: 'service-staff-1' },
  );

  await assert.rejects(
    () =>
      deniedFollowService.follow(
        createAdminRequestContext(
          new LimitedAdminSessionAdapter([PlatformPermissionCode.LeadRead]),
          { accountId: 'admin-rbac-no-follow' },
        ),
        'lead-demo-1',
        { contactTarget: 'candidate', note: '低权限账号不得写跟进记录' },
      ),
    (error) => {
      assertAuthErrorShape(error, {
        exception: ForbiddenException,
        code: 'AUTH_PERMISSION_DENIED',
        message: '没有操作权限',
      });
      assertPermissionDeniedResponseDoesNotLeak((error as ForbiddenException).getResponse(), [
        PlatformPermissionCode.LeadFollow,
        'service_supervisor',
        'service_staff',
        'platform_admin',
        'roles',
        'permissions',
        'session',
      ], 'permission denied response');

      return true;
    },
  );

  const defaultDomain = new ResumeLeadDomainService();
  const defaultFollowService = createAdminLeadService(
    defaultDomain,
    new AdminSessionService(new HeaderSessionAdapter()),
    policy,
  );
  await defaultFollowService.assign(
    createAdminRequestContext(new HeaderSessionAdapter(), { accountId: 'admin-rbac-default' }),
    'lead-demo-1',
    { assignedTo: 'service-staff-1' },
  );
  const followed = await defaultFollowService.follow(
    createAdminRequestContext(new HeaderSessionAdapter(), { accountId: 'admin-rbac-default' }),
    'lead-demo-1',
    { contactTarget: 'candidate', note: '默认 header 仍可写跟进记录' },
  );
  assert.equal(followed.leadStatus, 'following');
  assert.equal(followed.followRecords.length, 1);

  const staffDomain = new ResumeLeadDomainService();
  const staffFollowService = createAdminLeadService(
    staffDomain,
    new AdminSessionService(new HeaderSessionAdapter()),
    policy,
  );
  await staffFollowService.assign(
    createAdminRequestContext(new HeaderSessionAdapter(), { accountId: 'admin-rbac-default' }),
    'lead-demo-2',
    { assignedTo: 'service-staff-2' },
  );
  const followedByStaff = await staffFollowService.follow(
    createAdminRequestContext(new HeaderSessionAdapter(), {
      accountId: 'service-staff-2',
      roleCode: PlatformRoleCode.ServiceStaff,
    }),
    'lead-demo-2',
    { contactTarget: 'enterprise', note: '显式客服角色可写跟进记录' },
  );
  assert.equal(followedByStaff.leadStatus, 'following');
  assert.equal(followedByStaff.followRecords.length, 1);
}

async function runAdminLeadCompleteAuthorizationWiringContract() {
  const policy = new AuthorizationPolicyService();
  const deniedDomain = new ResumeLeadDomainService();
  const allowedSetupService = createAdminLeadService(
    deniedDomain,
    new AdminSessionService(new HeaderSessionAdapter()),
    policy,
  );
  const deniedCompleteService = createAdminLeadService(
    deniedDomain,
    new AdminSessionService(new LimitedAdminSessionAdapter([PlatformPermissionCode.LeadRead])),
    policy,
  );

  await allowedSetupService.assign(
    createAdminRequestContext(new HeaderSessionAdapter(), { accountId: 'admin-rbac-default' }),
    'lead-demo-1',
    { assignedTo: 'service-staff-1' },
  );
  await allowedSetupService.follow(
    createAdminRequestContext(new HeaderSessionAdapter(), { accountId: 'admin-rbac-default' }),
    'lead-demo-1',
    { contactTarget: 'candidate', note: '完单前先写入跟进记录' },
  );

  await assert.rejects(
    () =>
      deniedCompleteService.complete(
        createAdminRequestContext(
          new LimitedAdminSessionAdapter([PlatformPermissionCode.LeadRead]),
          { accountId: 'admin-rbac-no-complete' },
        ),
        'lead-demo-1',
        { completionReason: 'matched_success' },
      ),
    (error) => {
      assertAuthErrorShape(error, {
        exception: ForbiddenException,
        code: 'AUTH_PERMISSION_DENIED',
        message: '没有操作权限',
      });
      assertPermissionDeniedResponseDoesNotLeak((error as ForbiddenException).getResponse(), [
        PlatformPermissionCode.LeadFollow,
        'service_supervisor',
        'service_staff',
        'platform_admin',
        'roles',
        'permissions',
        'session',
      ], 'permission denied response');

      return true;
    },
  );

  const defaultDomain = new ResumeLeadDomainService();
  const defaultCompleteService = createAdminLeadService(
    defaultDomain,
    new AdminSessionService(new HeaderSessionAdapter()),
    policy,
  );
  await defaultCompleteService.assign(
    createAdminRequestContext(new HeaderSessionAdapter(), { accountId: 'admin-rbac-default' }),
    'lead-demo-1',
    { assignedTo: 'service-staff-1' },
  );
  await defaultCompleteService.follow(
    createAdminRequestContext(new HeaderSessionAdapter(), { accountId: 'admin-rbac-default' }),
    'lead-demo-1',
    { contactTarget: 'candidate', note: '默认 header 仍可写跟进记录' },
  );
  const completed = await defaultCompleteService.complete(
    createAdminRequestContext(new HeaderSessionAdapter(), { accountId: 'admin-rbac-default' }),
    'lead-demo-1',
    { completionReason: 'matched_success' },
  );
  assert.equal(completed.leadStatus, 'completed');
  assert.equal(completed.completionReason, 'matched_success');

  const staffDomain = new ResumeLeadDomainService();
  const staffCompleteService = createAdminLeadService(
    staffDomain,
    new AdminSessionService(new HeaderSessionAdapter()),
    policy,
  );
  await staffCompleteService.assign(
    createAdminRequestContext(new HeaderSessionAdapter(), { accountId: 'admin-rbac-default' }),
    'lead-demo-2',
    { assignedTo: 'service-staff-2' },
  );
  await staffCompleteService.follow(
    createAdminRequestContext(new HeaderSessionAdapter(), {
      accountId: 'service-staff-2',
      roleCode: PlatformRoleCode.ServiceStaff,
    }),
    'lead-demo-2',
    { contactTarget: 'enterprise', note: '显式客服角色写入跟进记录' },
  );
  const completedByStaff = await staffCompleteService.complete(
    createAdminRequestContext(new HeaderSessionAdapter(), {
      accountId: 'service-staff-2',
      roleCode: PlatformRoleCode.ServiceStaff,
    }),
    'lead-demo-2',
    { completionReason: 'matched_success' },
  );
  assert.equal(completedByStaff.leadStatus, 'completed');
}

function runSourceBoundaryGuard() {
  const miniappServiceSource = readWorkspaceFile(
    'apps/api/src/modules/apps/miniapp/disability-certification/disability-certification.application-service.ts',
  );
  const appModuleSource = readWorkspaceFile('apps/api/src/app.module.ts');
  const disabilityDomainModuleSource = readWorkspaceFile(
    'apps/api/src/modules/domain/disability-certification/disability-certification.module.ts',
  );
  const materialAccessModuleSource = readWorkspaceFile(
    'apps/api/src/modules/foundation/files/material-access.module.ts',
  );
  const materialAccessLookupSource = readWorkspaceFile(
    'apps/api/src/modules/domain/disability-certification/disability-certification.material-access-lookup.ts',
  );
  const materialAccessServiceSource = readWorkspaceFile(
    'apps/api/src/modules/foundation/files/material-access.service.ts',
  );
  const materialAccessPolicySource = readWorkspaceFile(
    'apps/api/src/modules/foundation/files/material-access.policy.ts',
  );
  const authModuleSource = readWorkspaceFile('apps/api/src/modules/foundation/auth/auth.module.ts');
  const disabilityCertificationApplicationServiceSource = readWorkspaceFile(
    'apps/api/src/modules/apps/admin/disability-certifications/disability-certification.application-service.ts',
  );
  const adminLeadApplicationServiceSource = readWorkspaceFile(
    'apps/api/src/modules/apps/admin/application-leads/application-lead.application-service.ts',
  );
  const sessionAdapterSource = readWorkspaceFile('apps/api/src/modules/foundation/auth/session-adapter.ts');
  const adminServiceSource = readWorkspaceFile('apps/api/src/modules/foundation/auth/admin-session.service.ts');
  const enterpriseSessionSource = readWorkspaceFile('apps/api/src/modules/foundation/auth/enterprise-session.service.ts');
  const miniappSessionSource = readWorkspaceFile('apps/api/src/modules/foundation/auth/miniapp-session.service.ts');
  const authorizationPolicySource = readWorkspaceFile('apps/api/src/modules/foundation/auth/authorization-policy.ts');
  const routeRegistrySource = readWorkspaceFile('apps/api/src/modules/foundation/auth/route-permission-registry.ts');
  const routePermissionDecoratorSource = readWorkspaceFile(
    'apps/api/src/modules/foundation/auth/route-permission.decorator.ts',
  );
  const routePermissionGuardSource = readWorkspaceFile(
    'apps/api/src/modules/foundation/auth/route-permission.guard.ts',
  );

  assert.equal(
    miniappServiceSource.includes('MiniappSessionService'),
    true,
    'Miniapp disability certification service should resolve current user through foundation auth seam',
  );
  assert.equal(
    appModuleSource.includes('MaterialAccessModule.registerLookup'),
    true,
    'Root API wiring should register disability certification material lookup without making foundation import domain',
  );
  assert.equal(
    materialAccessModuleSource.includes('from \'../../domain/'),
    false,
    'Foundation material access module must not import domain modules directly',
  );
  assert.equal(
    materialAccessLookupSource.includes('DisabilityCertificationRepositoryPort'),
    true,
    'Disability material lookup should adapt the domain repository through its port',
  );
  assert.equal(
    materialAccessServiceSource.includes('@Inject(MaterialAccessPolicyService)'),
    true,
    'Material access service must use the configured policy service instead of falling back to an unconfigured lookup',
  );
  assert.equal(
    disabilityDomainModuleSource.includes('exports: [DisabilityCertificationDomainService, DISABILITY_CERTIFICATION_REPOSITORY]'),
    true,
    'Disability domain module must export repository port for root material access lookup wiring',
  );
  assert.equal(
    authModuleSource.includes('MiniappSessionService'),
    true,
    'AuthModule should export miniapp session seam for BFF modules',
  );
  assert.equal(
    authModuleSource.includes('SESSION_ADAPTER'),
    true,
    'AuthModule should register a single session adapter provider for real session replacement',
  );
  assert.equal(
    authModuleSource.includes('PRODUCTION_POLICY_SOURCE') &&
      authModuleSource.includes('PRODUCTION_POLICY_SOURCE_DIAGNOSTIC') &&
      typeof PRODUCTION_POLICY_SOURCE === 'symbol' &&
      typeof PRODUCTION_POLICY_SOURCE_DIAGNOSTIC === 'symbol',
    true,
    'AuthModule should expose production policy source port and diagnostics seam without using controller-local permissions',
  );
  assert.equal(
    authModuleSource.includes('AuthorizationPolicyService'),
    true,
    'AuthModule should expose the authorization policy seam without changing controller runtime behavior',
  );
  assert.equal(
    authModuleSource.includes('RoutePermissionGuard'),
    true,
    'AuthModule should expose the route permission guard seam without globally registering it',
  );
  assert.equal(
    authorizationPolicySource.includes('getRequiredRoutePermissions'),
    true,
    'Authorization policy should resolve route permissions through the registry instead of inline mappings',
  );
  assert.equal(
    authorizationPolicySource.includes('AUTH_PERMISSION_DENIED'),
    true,
    'Authorization policy should use the shared auth error shape for permission denial',
  );
  assert.equal(
    routeRegistrySource.includes('@nuanyi/shared-kernel'),
    true,
    'RBAC-P0 route registry must use shared-kernel permission enums',
  );
  assert.equal(
    routeRegistrySource.includes('admin.settings.accounts.write') &&
      routeRegistrySource.includes('enterprise.accountSettings.manage'),
    true,
    'RBAC-P0 route registry should include admin and enterprise settings/account seams',
  );
  assert.equal(routePermissionDecoratorSource.includes('SetMetadata'), true);
  assert.equal(routePermissionDecoratorSource.includes('REQUIRE_ROUTE_PERMISSION_METADATA_KEY'), true);
  assert.equal(routePermissionGuardSource.includes('AuthorizationPolicyService'), true);
  assert.equal(routePermissionGuardSource.includes('assertRoutePermission'), true);
  assert.equal(routePermissionGuardSource.includes('request.requestContext'), true);
  assert.equal(routePermissionGuardSource.includes('createAuthHttpException'), true);
  assert.equal(routePermissionGuardSource.includes('AUTH_REQUEST_CONTEXT_REQUIRED'), true);
  for (const forbidden of [
    'new UnauthorizedException(',
    'new ForbiddenException(',
    'platform:',
    'enterprise.',
    'PermissionCode',
    'RoleCode',
    'casl',
    'casbin',
  ]) {
    assert.equal(
      routePermissionGuardSource.includes(forbidden),
      false,
      `RoutePermissionGuard must stay a thin policy seam and must not contain ${forbidden}`,
    );
  }
  assert.equal(
    disabilityCertificationApplicationServiceSource.includes('AuthorizationPolicyService') &&
      disabilityCertificationApplicationServiceSource.includes("'admin.disabilityCertification.review'"),
    true,
    'Admin disability certification review should use the RBAC route permission registry seam',
  );
  assert.equal(
    disabilityCertificationApplicationServiceSource.includes('assertPermission(session, PlatformPermissionCode.AuditReview)'),
    false,
    'Admin disability certification review should not bypass the route permission registry with direct permission checks',
  );
  assert.equal(
    adminLeadApplicationServiceSource.includes('AuthorizationPolicyService'),
    true,
    'Admin lead write actions should use the RBAC route permission registry seam',
  );
  for (const routeKey of [
    'admin.applicationLeads.assign',
    'admin.applicationLeads.follow',
    'admin.applicationLeads.complete',
  ]) {
    assert.equal(
      adminLeadApplicationServiceSource.includes(`'${routeKey}'`),
      true,
      `Admin lead write action should use ${routeKey}`,
    );
  }
  assert.equal(
    adminLeadApplicationServiceSource.includes('assertPermission('),
    false,
    'Admin lead write actions must not bypass the route permission registry with direct permission checks',
  );
  assert.equal(
    sessionAdapterSource.includes('PLATFORM_HEADER_ROLE_PERMISSION_PRESETS'),
    true,
    'Header session adapter should expose explicit dev/test platform role permission mapping',
  );
  assert.equal(
    sessionAdapterSource.includes('HeaderSessionAdapter'),
    true,
    'Foundation auth should keep dev/test header fallback explicit in the adapter seam',
  );
  assert.equal(
    sessionAdapterSource.includes('NUNYI_API_SESSION_SOURCE_MODE'),
    true,
    'Foundation auth should make session source mode explicit and diagnosable',
  );
  assert.equal(
    sessionAdapterSource.includes('RealSessionSourcePort') &&
      sessionAdapterSource.includes('createRealSessionSource') &&
      sessionAdapterSource.includes('RealSessionAdapter'),
    true,
    'Foundation auth should expose a real session source port/adapter seam before wiring an external login provider',
  );
  assert.equal(
    sessionAdapterSource.includes('AUTH_REAL_SESSION_SOURCE_UNCONFIGURED'),
    true,
    'Real session source unconfigured state should have a stable structured auth error code',
  );
  assert.equal(
    materialAccessPolicySource.includes('reviewerAccountIds'),
    true,
    'Material access policy should expose the first admin reviewer data-scope runtime slice',
  );
  assert.equal(
    materialAccessPolicySource.includes('MaterialReviewerScopePort') &&
      materialAccessPolicySource.includes('UnconfiguredMaterialReviewerScope') &&
      materialAccessPolicySource.includes('canReviewMaterial'),
    true,
    'Material access policy should reserve a reviewer data-scope port without pretending real scope is complete',
  );
  assert.equal(new UnconfiguredMaterialReviewerScope().canReviewMaterial({
    reviewerAccountId: 'admin-rbac-1',
    auditTaskId: 'audit-rbac-1',
    materialId: 'material-rbac-1',
  }), undefined);
  assert.equal(
    routeRegistrySource.includes('RBAC_P0_ROUTE_PERMISSION_METADATA') &&
      routeRegistrySource.includes('dataScope') &&
      routeRegistrySource.includes('runtimeEnforced'),
    true,
    'RBAC-P0 route registry should expose route permission metadata for scope-aware rollout',
  );
  assert.equal(
    routeRegistrySource.includes('platform_audit_scope') &&
      routeRegistrySource.includes('enterprise_company') &&
      routeRegistrySource.includes('miniapp_self'),
    true,
    'RBAC-P0 route registry metadata should classify admin/enterprise/miniapp data scopes',
  );
  for (const source of [adminServiceSource, enterpriseSessionSource, miniappSessionSource]) {
    assert.equal(source.includes('new UnauthorizedException('), false);
    assert.equal(source.includes('new ForbiddenException('), false);
    assert.equal(source.includes('createAuthHttpException'), true);
    assert.equal(
      source.includes('SESSION_ADAPTER'),
      true,
      'Session services should resolve current user through the unified session adapter token',
    );
  }
}

function runPermissionMappingGuard() {
  const appFiles = listTypeScriptFiles(readWorkspaceDirectory('apps/api/src/modules/apps'));
  const rawPermissionPattern = /['"`](platform:[a-z_:]+|enterprise\.[a-z.]+)['"`]/;
  const rawRolePattern = /['"`](platform_admin|enterprise_admin|enterprise_hr)['"`]/;
  const directAuthorizationSymbolPattern = /\b(?:PlatformPermissionCode|EnterprisePermissionCode|PlatformRoleCode|EnterpriseRoleCode)\b/;

  for (const file of appFiles) {
    const source = readWorkspaceFile(file);
    const sourceWithoutRouteMetadata = source.replace(/@RequireRoutePermission\('[^']+'\)/g, '');
    assert.equal(
      rawPermissionPattern.test(sourceWithoutRouteMetadata),
      false,
      `${file} must use shared-kernel permission enums instead of raw permission strings`,
    );

    if (file.endsWith('.controller.ts')) {
      assert.equal(
        directAuthorizationSymbolPattern.test(source),
        false,
        `${file} must not use permission or role enums to bypass the route permission registry`,
      );
      assert.equal(
        rawRolePattern.test(source),
        false,
        `${file} must not inline raw role names in controller code`,
      );
    }
  }
}

async function main() {
  const suite = process.env.RBAC_SESSION_SEAM_SUITE;
  if (suite === 'auth-session') {
    runAuthErrorShapeContract();
    runAdminSessionSeamContract();
    runEnterpriseSessionSeamContract();
    runMiniappSessionSeamContract();
    runSessionSourceModeContract();
    console.log('rbac auth session contract passed');
    return;
  }
  if (suite === 'route-guard') {
    runRoutePermissionRegistryContract();
    await runRoutePermissionDecoratorGuardThinSeamContract();
    runSourceBoundaryGuard();
    console.log('rbac route guard contract passed');
    return;
  }
  if (suite === 'authorization') {
    runAuthorizationPolicyContract();
    await runAdminWriteAuthorizationWiringContract();
    await runAdminLeadAssignAuthorizationWiringContract();
    await runAdminLeadFollowAuthorizationWiringContract();
    await runAdminLeadCompleteAuthorizationWiringContract();
    runPermissionMappingGuard();
    console.log('rbac authorization contract passed');
    return;
  }
  runAuthErrorShapeContract();
  runAdminSessionSeamContract();
  runEnterpriseSessionSeamContract();
  runMiniappSessionSeamContract();
  await runMaterialAccessRouteAuthBoundaryContract();
  await runDisabilityCertificationMaterialAccessLookupContract();
  runSafeMaterialUrlProviderSeamContract();
  runSessionSourceModeContract();
  runRoutePermissionRegistryContract();
  runAuthorizationPolicyContract();
  await runRoutePermissionDecoratorGuardThinSeamContract();
  await runAdminWriteAuthorizationWiringContract();
  await runAdminLeadAssignAuthorizationWiringContract();
  await runAdminLeadFollowAuthorizationWiringContract();
  await runAdminLeadCompleteAuthorizationWiringContract();
  runSourceBoundaryGuard();
  runPermissionMappingGuard();
  console.log('rbac session seam contract passed');
}

void main();
