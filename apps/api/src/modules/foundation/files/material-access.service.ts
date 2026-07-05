import { Inject, Injectable } from '@nestjs/common';
import { createAuthHttpException } from '../auth/auth-error-response';
import { MaterialAccessRouteRequest } from './material-access';
import { MaterialAccessPolicyService } from './material-access.policy';

@Injectable()
export class MaterialAccessService {
  constructor(
    @Inject(MaterialAccessPolicyService)
    private readonly policyService: MaterialAccessPolicyService = new MaterialAccessPolicyService(),
  ) {}

  async resolveControlledRoute(request: MaterialAccessRouteRequest): Promise<never> {
    await this.policyService.assertCanAccess(request);

    throw createAuthHttpException(
      403,
      'MATERIAL_ACCESS_PROVIDER_UNCONFIGURED',
      '材料安全访问服务尚未配置',
    );
  }
}
