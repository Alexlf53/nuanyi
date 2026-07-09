import { Inject, Injectable } from '@nestjs/common';
import { createAuthHttpException } from '../auth/auth-error-response';
import {
  DevMaterialUploadRequest,
  DevMaterialUploadResult,
  DevMaterialUploadPreparation,
  MaterialAccessResolvedRoute,
  MaterialAccessRouteRequest,
} from './material-access';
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

  createDevUploadResult(request: DevMaterialUploadRequest): DevMaterialUploadResult {
    const userId = request.userId.trim();
    const fileName = request.fileName.trim();

    if (!userId || !fileName || fileName.includes('/') || fileName.includes('\\')) {
      throw createAuthHttpException(
        403,
        'MATERIAL_UPLOAD_DEV_INVALID_REQUEST',
        '开发态材料上传请求无效',
      );
    }

    return {
      mode: 'dev',
      fileName,
      fileUrl: `/materials/dev/${encodeURIComponent(userId)}/${encodeURIComponent(fileName)}`,
      mimeType: request.mimeType,
      fileSize: request.fileSize,
      note: '开发态上传接收口不写入真实存储；返回值仅用于当前 submit 临时 fileUrl 兼容输入。',
    };
  }

  createDevUploadPreparation(request: DevMaterialUploadRequest): DevMaterialUploadPreparation {
    const upload = this.createDevUploadResult(request);
    const now = Date.now();
    return {
      ...upload,
      fileId: `file-${request.userId}-${now}`,
      uploadToken: `upload-${request.userId}-${now}`,
      uploadMethod: 'POST',
      uploadUrl: `/api/v1/materials/uploads/dev/${encodeURIComponent(request.userId)}/${encodeURIComponent(request.fileName.trim())}`,
      expiresAt: new Date(now + 15 * 60 * 1000).toISOString(),
      headers: {
        'x-upload-mode': 'dev',
      },
      maxFileSizeBytes: 10 * 1024 * 1024,
      allowedMimeTypes: request.mimeType ? [request.mimeType] : [],
    };
  }
}
