import { CanActivate, ExecutionContext, ForbiddenException, Inject, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { CompanyOnboardingAccessPolicyService } from '../../domain/company-onboarding/company-onboarding-access-policy.service';
import {
  ALLOW_UNVERIFIED_ENTERPRISE_METADATA_KEY,
  REQUIRE_ROUTE_PERMISSION_METADATA_KEY,
} from '../../foundation/auth/route-permission.decorator';
import { RbacP0RouteKey, getRoutePermissionMetadata } from '../../foundation/auth/route-permission-registry';
import { RequestContext } from '../../foundation/auth/request-context';

@Injectable()
export class EnterpriseCompanyAuthGuard implements CanActivate {
  constructor(
    @Inject(Reflector)
    private readonly reflector: Reflector,
    @Inject(CompanyOnboardingAccessPolicyService)
    private readonly accessPolicy: CompanyOnboardingAccessPolicyService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const routeKey = this.reflector.getAllAndOverride<RbacP0RouteKey | undefined>(
      REQUIRE_ROUTE_PERMISSION_METADATA_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!routeKey || getRoutePermissionMetadata(routeKey).surface !== 'enterprise') {
      return true;
    }

    const allowsUnverified = this.reflector.getAllAndOverride<boolean | undefined>(
      ALLOW_UNVERIFIED_ENTERPRISE_METADATA_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (allowsUnverified) {
      return true;
    }

    const request = context.switchToHttp().getRequest<{ requestContext?: RequestContext }>();
    const companyId = request.requestContext?.actor.companyId;
    if (!companyId || !(await this.accessPolicy.isCompanyApproved(companyId))) {
      throw new ForbiddenException({
        success: false,
        error: {
          code: 'AUTH_COMPANY_CERTIFICATION_REQUIRED',
          message: '暂无权限，请联系管理员',
        },
      });
    }

    return true;
  }
}
