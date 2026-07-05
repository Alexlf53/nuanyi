import { Inject, Injectable } from '@nestjs/common';
import { createAuthHttpException } from '../auth/auth-error-response';
import { MaterialAccessResolvedRoute, MaterialAccessRouteRequest } from './material-access';
import { MaterialAccessPolicyService } from './material-access.policy';
import {
  SAFE_MATERIAL_URL_PROVIDER,
  SafeMaterialUrlProviderPort,
} from './material-safe-url.provider';

@Injectable()
export class MaterialAccessService {
  constructor(
    @Inject(MaterialAccessPolicyService)
    private readonly policyService: MaterialAccessPolicyService = new MaterialAccessPolicyService(),
    @Inject(SAFE_MATERIAL_URL_PROVIDER)
    private readonly safeUrlProvider: SafeMaterialUrlProviderPort,
  ) {}

  async resolveControlledRoute(request: MaterialAccessRouteRequest): Promise<MaterialAccessResolvedRoute> {
    const decision = await this.policyService.assertCanAccess(request);

    if (!decision.material?.fileUrl) {
      throw createAuthHttpException(
        403,
        'MATERIAL_ACCESS_PROVIDER_UNCONFIGURED',
        '材料安全访问服务尚未配置',
      );
    }

    return {
      mode: 'redirect',
      url: this.safeUrlProvider.createSafeUrl({
        materialId: decision.material.materialId,
        publicUrl: decision.material.fileUrl,
      }),
    };
  }
}
