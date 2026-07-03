import { Injectable } from '@nestjs/common';
import { createAuthHttpException } from '../auth/auth-error-response';
import { MaterialAccessRouteRequest } from './material-access';

@Injectable()
export class MaterialAccessService {
  resolveControlledRoute(request: MaterialAccessRouteRequest): never {
    void request;

    throw createAuthHttpException(
      403,
      'MATERIAL_ACCESS_PROVIDER_UNCONFIGURED',
      '材料安全访问服务尚未配置',
    );
  }
}
