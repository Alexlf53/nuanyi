import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { createAuthHttpException } from '../auth/auth-error-response';
import {
  DevMaterialUploadRequest,
  DevMaterialUploadResult,
  DevMaterialUploadPreparation,
  MaterialAccessResolvedRoute,
  MaterialAccessRouteRequest,
} from './material-access';
import { MaterialAccessPolicyService } from './material-access.policy';
import { DevMaterialStorageService } from './dev-material-storage.service';

@Injectable()
export class MaterialAccessService {
  constructor(
    @Inject(MaterialAccessPolicyService)
    private readonly policyService: MaterialAccessPolicyService = new MaterialAccessPolicyService(),
    @Inject(DevMaterialStorageService)
    private readonly devStorage: DevMaterialStorageService,
  ) {}

  async resolveControlledRoute(request: MaterialAccessRouteRequest): Promise<MaterialAccessResolvedRoute> {
    const decision = await this.policyService.assertCanAccess(request);

    if (!decision.material) {
      throw createAuthHttpException(
        403,
        'MATERIAL_ACCESS_PROVIDER_UNCONFIGURED',
        '材料安全访问服务尚未配置',
      );
    }

    const stored = await this.devStorage.readByFileId(decision.material.materialId);
    if (stored) {
      return { mode: 'content', bytes: stored.bytes, mimeType: stored.mimeType };
    }
    throw new NotFoundException({
      success: false,
      error: { code: 'MATERIAL_DEV_FILE_NOT_FOUND', message: '开发态材料不存在' },
    });
  }

  async resolveControlledThumbnailRoute(request: MaterialAccessRouteRequest, width: 128 | 256): Promise<MaterialAccessResolvedRoute> {
    const decision = await this.policyService.assertCanAccess(request);
    if (!decision.material) {
      throw createAuthHttpException(403, 'MATERIAL_ACCESS_PROVIDER_UNCONFIGURED', '材料安全访问服务尚未配置');
    }
    const stored = await this.devStorage.readThumbnailByFileId(decision.material.materialId, width);
    if (stored) return { mode: 'content', bytes: stored.bytes, mimeType: stored.mimeType };
    throw new NotFoundException({
      success: false,
      error: { code: 'MATERIAL_THUMBNAIL_NOT_FOUND', message: '材料缩略图不存在' },
    });
  }

  async resolvePublishedCompanyAlbumFile(input: { fileId: string }): Promise<MaterialAccessResolvedRoute> {
    return this.resolvePublishedCompanyFile(input.fileId);
  }

  async resolvePublishedCompanyLogoFile(input: { fileId: string }): Promise<MaterialAccessResolvedRoute> {
    return this.resolvePublishedCompanyFile(input.fileId);
  }

  private async resolvePublishedCompanyFile(fileId: string): Promise<MaterialAccessResolvedRoute> {
    const stored = await this.devStorage.readByFileId(fileId);
    if (stored) {
      return { mode: 'content', bytes: stored.bytes, mimeType: stored.mimeType };
    }
    throw new NotFoundException({
      success: false,
      error: { code: 'MATERIAL_DEV_FILE_NOT_FOUND', message: '开发态材料不存在' },
    });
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

  async createDevUploadPreparation(request: DevMaterialUploadRequest): Promise<DevMaterialUploadPreparation> {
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
      maxFileSizeBytes: request.maxFileSizeBytes ?? 10 * 1024 * 1024,
      allowedMimeTypes: request.allowedMimeTypes ?? (request.mimeType ? [request.mimeType] : []),
    };
    await this.devStorage.createUploadSession(preparation.uploadToken, {
      fileId: preparation.fileId,
      userId: request.userId.trim(),
      fileName: upload.fileName,
      mimeType: request.mimeType,
      fileSize: request.fileSize,
      expiresAt: preparation.expiresAt,
    });
    return preparation;
  }

  async storeDevUpload(uploadToken: string, userId: string, fileName: string, bytes: Buffer): Promise<DevMaterialUploadResult> {
    const session = await this.devStorage.store(uploadToken, userId, fileName, bytes);
    return this.createDevUploadResult(session);
  }

  async deleteDevUpload(uploadToken: string): Promise<void> {
    await this.devStorage.delete(uploadToken);
  }

  async consumeUploadedDevMaterial(input: { uploadToken: string; userId: string; fileId: string; fileName: string; mimeType: string; fileSize: number }) {
    return this.devStorage.consumeUploaded(input.uploadToken, input.userId, input.fileId, input.fileName, input.mimeType, input.fileSize);
  }

  async releaseConsumedDevMaterial(uploadToken: string): Promise<void> {
    await this.devStorage.releaseConsumed(uploadToken);
  }

  async requireUploadedDevMaterial(input: { uploadToken: string; userId: string; fileId: string; fileName: string; mimeType: string; fileSize: number }) {
    return this.devStorage.requireUploaded(input.uploadToken, input.userId, input.fileId, input.fileName, input.mimeType, input.fileSize);
  }

  async readDevMaterial(fileId: string) {
    const material = await this.devStorage.readByFileId(fileId);
    if (!material) throw new NotFoundException({ success: false, error: { code: 'MATERIAL_DEV_FILE_NOT_FOUND', message: '开发态材料不存在' } });
    return material;
  }

  async readDevMaterialThumbnail(fileId: string, width: 128 | 256) {
    const thumbnail = await this.devStorage.readThumbnailByFileId(fileId, width);
    if (!thumbnail) throw new NotFoundException({ success: false, error: { code: 'MATERIAL_THUMBNAIL_NOT_FOUND', message: '材料缩略图不存在' } });
    return thumbnail;
  }

  async ensureDevMaterialThumbnail(fileId: string, width: 128 | 256) {
    const thumbnail = await this.devStorage.ensureThumbnailByFileId(fileId, width);
    if (!thumbnail) throw new NotFoundException({ success: false, error: { code: 'MATERIAL_THUMBNAIL_NOT_FOUND', message: '材料缩略图不存在' } });
    return thumbnail;
  }
}
