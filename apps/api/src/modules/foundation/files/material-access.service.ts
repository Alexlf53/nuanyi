import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { createAuthHttpException } from '../auth/auth-error-response';
import {
  DevMaterialUploadRequest,
  DevMaterialUploadResult,
  DevMaterialUploadPreparation,
  MaterialAccessResolvedRoute,
  MaterialAccessRouteRequest,
  isSafePublicMaterialUrl,
} from './material-access';
import { MaterialAccessPolicyService } from './material-access.policy';
import { DevMaterialStorageService } from './dev-material-storage.service';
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
    @Inject(DevMaterialStorageService)
    private readonly devStorage: DevMaterialStorageService = new DevMaterialStorageService(),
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

    const stored = this.devStorage.readByPublicUrl(decision.material.fileUrl);
    if (stored) {
      return { mode: 'content', bytes: stored.bytes, mimeType: stored.mimeType };
    }
    if (this.devStorage.wasDeleted(decision.material.fileUrl)) {
      throw new NotFoundException({
        success: false,
        error: { code: 'MATERIAL_DEV_FILE_NOT_FOUND', message: '开发态材料不存在' },
      });
    }

    return {
      mode: 'redirect',
      url: this.safeUrlProvider.createSafeUrl({
        materialId: decision.material.materialId,
        publicUrl: decision.material.fileUrl,
      }),
    };
  }

  resolvePublishedCompanyAlbumFile(input: { albumItemId: string; fileUrl: string }): MaterialAccessResolvedRoute {
    if (!isSafePublicMaterialUrl(input.fileUrl)) {
      throw createAuthHttpException(403, 'MATERIAL_PUBLIC_ALBUM_INVALID', '公开企业相册材料无效');
    }

    const stored = this.devStorage.readByPublicUrl(input.fileUrl);
    if (stored) {
      return { mode: 'content', bytes: stored.bytes, mimeType: stored.mimeType };
    }
    if (this.devStorage.wasDeleted(input.fileUrl)) {
      throw new NotFoundException({
        success: false,
        error: { code: 'MATERIAL_DEV_FILE_NOT_FOUND', message: '开发态材料不存在' },
      });
    }
    return {
      mode: 'redirect',
      url: this.safeUrlProvider.createSafeUrl({ materialId: input.albumItemId, publicUrl: input.fileUrl }),
    };
  }

  createDevUploadResult(request: DevMaterialUploadRequest): DevMaterialUploadResult {
    const userId = request.userId.trim();
    const fileName = request.fileName.trim();

    if (!userId || userId === '.' || userId === '..' || !fileName || fileName === '.' || fileName === '..' || fileName.includes('/') || fileName.includes('\\')) {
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
      note: '开发态上传地址仅可通过受控材料路由读取。',
    };
  }

  createDevUploadPreparation(request: DevMaterialUploadRequest): DevMaterialUploadPreparation {
    const upload = this.createDevUploadResult(request);
    const now = Date.now();
    const uploadToken = randomUUID();
    const preparation: DevMaterialUploadPreparation = {
      ...upload,
      fileId: `file-${request.userId}-${now}-${randomUUID()}`,
      uploadToken,
      uploadMethod: 'POST',
      uploadUrl: `/api/v1/materials/uploads/dev/${encodeURIComponent(request.userId)}/${encodeURIComponent(request.fileName.trim())}`,
      expiresAt: new Date(now + 15 * 60 * 1000).toISOString(),
      headers: {
        'x-upload-mode': 'dev',
        'x-upload-token': uploadToken,
      },
      maxFileSizeBytes: 10 * 1024 * 1024,
      allowedMimeTypes: request.mimeType ? [request.mimeType] : [],
    };
    this.devStorage.createUploadSession(preparation.uploadToken, {
      fileId: preparation.fileId,
      userId: request.userId.trim(),
      fileName: upload.fileName,
      mimeType: request.mimeType,
      fileSize: request.fileSize,
      expiresAt: preparation.expiresAt,
    });
    return preparation;
  }

  storeDevUpload(uploadToken: string, userId: string, fileName: string, bytes: Buffer): DevMaterialUploadResult {
    const session = this.devStorage.store(uploadToken, userId, fileName, bytes);
    return this.createDevUploadResult(session);
  }

  deleteDevUpload(uploadToken: string): void {
    this.devStorage.delete(uploadToken);
  }

  stageDevUploadDeletion(uploadToken: string): void {
    this.devStorage.stageDelete(uploadToken);
  }

  finalizeDevUploadDeletion(uploadToken: string): void {
    this.devStorage.finalizeDelete(uploadToken);
  }

  rollbackDevUploadDeletion(uploadToken: string): void {
    this.devStorage.rollbackDelete(uploadToken);
  }

  consumeUploadedDevMaterial(input: { uploadToken: string; userId: string; fileId: string; fileName: string; mimeType: string; fileSize: number }) {
    return this.devStorage.consumeUploaded(input.uploadToken, input.userId, input.fileId, input.fileName, input.mimeType, input.fileSize);
  }

  releaseConsumedDevMaterial(uploadToken: string): void {
    this.devStorage.releaseConsumed(uploadToken);
  }

  requireUploadedDevMaterial(input: { uploadToken: string; userId: string; fileId: string; fileName: string; mimeType: string; fileSize: number }) {
    return this.devStorage.requireUploaded(input.uploadToken, input.userId, input.fileId, input.fileName, input.mimeType, input.fileSize);
  }

  readDevMaterial(fileUrl: string) {
    const material = this.devStorage.readByPublicUrl(fileUrl);
    if (!material) throw new NotFoundException({ success: false, error: { code: 'MATERIAL_DEV_FILE_NOT_FOUND', message: '开发态材料不存在' } });
    return material;
  }
}
