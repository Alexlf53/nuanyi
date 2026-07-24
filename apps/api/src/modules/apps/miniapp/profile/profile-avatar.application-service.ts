import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  CommitMiniappProfileAvatarUploadRequestDto,
  MiniappProfileAvatarDto,
  PrepareMiniappProfileAvatarUploadRequestDto,
} from '@nuanyi/shared-kernel';

import { MiniappSessionService } from '../../../foundation/auth/miniapp-session.service';
import { RequestContext } from '../../../foundation/auth/request-context';
import { PrismaService } from '../../../foundation/database/prisma.service';
import { MaterialAccessService } from '../../../foundation/files/material-access.service';

const AVATAR_ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
const AVATAR_MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

@Injectable()
export class MiniappProfileAvatarApplicationService {
  constructor(
    @Inject(MiniappSessionService)
    private readonly miniappSessionService: MiniappSessionService,
    @Inject(MaterialAccessService)
    private readonly materialAccessService: MaterialAccessService,
    @Inject(PrismaService)
    private readonly prisma: PrismaService,
  ) {}

  async getCurrent(requestContext: RequestContext): Promise<MiniappProfileAvatarDto | null> {
    return this.getByUserId(this.miniappSessionService.fromRequestContext(requestContext).userId);
  }

  async getByUserId(userId: string): Promise<MiniappProfileAvatarDto | null> {
    const file = await this.prisma.file.findFirst({
      where: { id: avatarFileIdFor(userId), ownerType: 'user', ownerId: userId, purpose: 'profile_avatar' },
    });
    return file ? toAvatarDto(file) : null;
  }

  prepareUpload(
    requestContext: RequestContext,
    input: PrepareMiniappProfileAvatarUploadRequestDto,
  ) {
    const userId = this.miniappSessionService.fromRequestContext(requestContext).userId;
    const fileName = normalizeFileName(input?.fileName);
    const mimeType = normalizeMimeType(input?.mimeType);
    const fileSize = normalizeFileSize(input?.fileSize);
    return {
      ...this.materialAccessService.createDevUploadPreparation({ userId, fileName, mimeType, fileSize }),
      allowedMimeTypes: [...AVATAR_ALLOWED_MIME_TYPES],
      maxFileSizeBytes: AVATAR_MAX_FILE_SIZE_BYTES,
    };
  }

  async commitUpload(
    requestContext: RequestContext,
    input: CommitMiniappProfileAvatarUploadRequestDto,
  ): Promise<MiniappProfileAvatarDto> {
    const userId = this.miniappSessionService.fromRequestContext(requestContext).userId;
    const fileName = normalizeFileName(input?.fileName);
    const mimeType = normalizeMimeType(input?.mimeType);
    const fileSize = normalizeFileSize(input?.fileSize);
    const fileId = normalizeText(input?.fileId, '头像文件标识无效');
    const uploadToken = normalizeText(input?.uploadToken, '头像上传凭证无效');
    const uploaded = this.materialAccessService.consumeUploadedDevMaterial({
      uploadToken,
      userId,
      fileId,
      fileName,
      mimeType,
      fileSize,
    });
    const material = this.materialAccessService.createDevUploadResult(uploaded);
    const avatarFileId = avatarFileIdFor(userId);

    try {
      const file = await this.prisma.file.upsert({
        where: { id: avatarFileId },
        create: {
          id: avatarFileId,
          fileName,
          mimeType,
          fileSize,
          publicUrl: material.fileUrl,
          ownerType: 'user',
          ownerId: userId,
          purpose: 'profile_avatar',
        },
        update: {
          fileName,
          mimeType,
          fileSize,
          publicUrl: material.fileUrl,
          ownerType: 'user',
          ownerId: userId,
          purpose: 'profile_avatar',
        },
      });
      return toAvatarDto(file);
    } catch (error) {
      this.materialAccessService.releaseConsumedDevMaterial(uploadToken);
      throw error;
    }
  }

  async readCurrentFile(requestContext: RequestContext) {
    const userId = this.miniappSessionService.fromRequestContext(requestContext).userId;
    const file = await this.prisma.file.findFirst({
      where: { id: avatarFileIdFor(userId), ownerType: 'user', ownerId: userId, purpose: 'profile_avatar' },
    });
    if (!file) {
      throw new NotFoundException({ success: false, error: { code: 'MINIAPP_PROFILE_AVATAR_NOT_FOUND', message: '头像不存在' } });
    }
    return this.materialAccessService.readDevMaterial(file.publicUrl);
  }
}

function avatarFileIdFor(userId: string): string {
  return `miniapp-profile-avatar-${userId}`;
}

function normalizeFileName(value: unknown): string {
  const fileName = normalizeText(value, '头像文件名无效');
  if (fileName.includes('/') || fileName.includes('\\')) {
    throw new BadRequestException('头像文件名无效');
  }
  return fileName;
}

function normalizeMimeType(value: unknown): (typeof AVATAR_ALLOWED_MIME_TYPES)[number] {
  const mimeType = normalizeText(value, '头像图片格式无效').toLowerCase();
  if (!(AVATAR_ALLOWED_MIME_TYPES as readonly string[]).includes(mimeType)) {
    throw new BadRequestException('头像图片格式无效');
  }
  return mimeType as (typeof AVATAR_ALLOWED_MIME_TYPES)[number];
}

function normalizeFileSize(value: unknown): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value <= 0 || value > AVATAR_MAX_FILE_SIZE_BYTES) {
    throw new BadRequestException('头像图片大小无效');
  }
  return value;
}

function normalizeText(value: unknown, message: string): string {
  const normalized = typeof value === 'string' ? value.trim() : '';
  if (!normalized) {
    throw new BadRequestException(message);
  }
  return normalized;
}

function toAvatarDto(file: { id: string; fileName: string; mimeType: string | null; fileSize: number | null }): MiniappProfileAvatarDto {
  return {
    fileId: file.id,
    fileName: file.fileName,
    mimeType: file.mimeType ?? '',
    fileSize: file.fileSize ?? 0,
    readUrl: '/api/v1/miniapp/profile/avatar/file',
  };
}
