import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  CommitMiniappProfileAvatarUploadRequestDto,
  miniappImageUploadMaxFileSizeBytes,
  miniappImageUploadMimeTypes,
  MiniappProfileAvatarDto,
  PrepareMiniappProfileAvatarUploadRequestDto,
} from '@nuanyi/shared-kernel';

import { MiniappSessionService } from '../../../foundation/auth/miniapp-session.service';
import { RequestContext } from '../../../foundation/auth/request-context';
import { PrismaService } from '../../../foundation/database/prisma.service';
import { MaterialAccessService } from '../../../foundation/files/material-access.service';

const AVATAR_ALLOWED_MIME_TYPES = miniappImageUploadMimeTypes;
const AVATAR_MAX_FILE_SIZE_BYTES = miniappImageUploadMaxFileSizeBytes;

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

  async getByUserId(userId: string): Promise<MiniappProfileAvatarDto | null> {
    const file = await this.prisma.file.findFirst({
      where: { ownerType: 'user', ownerId: userId, purpose: 'profile_avatar' },
      orderBy: { createdAt: 'desc' },
    });
    if (!file) return null;
    const content = await this.prisma.materialContent.findUnique({ where: { fileId: file.id }, select: { fileId: true } });
    const thumbnails = await this.prisma.materialThumbnail.findMany({
      where: { fileId: file.id, width: { in: [128, 256] } },
      select: { width: true },
    });
    return content ? toAvatarDto(file, new Set(thumbnails.map((thumbnail) => thumbnail.width))) : null;
  }

  async prepareUpload(
    requestContext: RequestContext,
    input: PrepareMiniappProfileAvatarUploadRequestDto,
  ) {
    const userId = this.miniappSessionService.fromRequestContext(requestContext).userId;
    const fileName = normalizeFileName(input?.fileName);
    const mimeType = normalizeMimeType(input?.mimeType);
    const fileSize = normalizeFileSize(input?.fileSize);
    return {
      ...await this.materialAccessService.createDevUploadPreparation({ userId, fileName, mimeType, fileSize }),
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
    const uploaded = await this.materialAccessService.consumeUploadedDevMaterial({
      uploadToken,
      userId,
      fileId,
      fileName,
      mimeType,
      fileSize,
    });
    const material = this.materialAccessService.createDevUploadResult(uploaded);
    const previousAvatarFiles = await this.prisma.file.findMany({
      where: { ownerType: 'user', ownerId: userId, purpose: 'profile_avatar' },
      select: { id: true },
    });
    const previousAvatarFileIds = previousAvatarFiles
      .map((file) => file.id)
      .filter((previousFileId) => previousFileId !== fileId);

    try {
      const file = await this.prisma.$transaction(async (tx) => {
        const currentFile = await tx.file.upsert({
          where: { id: fileId },
          create: {
            id: fileId,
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
        if (previousAvatarFileIds.length > 0) {
          await tx.file.deleteMany({ where: { id: { in: previousAvatarFileIds } } });
          await tx.materialContent.deleteMany({ where: { fileId: { in: previousAvatarFileIds } } });
          await tx.materialThumbnail.deleteMany({ where: { fileId: { in: previousAvatarFileIds } } });
          await tx.devMaterialUploadSession.deleteMany({ where: { fileId: { in: previousAvatarFileIds } } });
        }
        return currentFile;
      });
      return toAvatarDto(file, new Set([128, 256]));
    } catch (error) {
      await this.materialAccessService.releaseConsumedDevMaterial(uploadToken);
      throw error;
    }
  }

  async readCurrentFile(requestContext: RequestContext) {
    const userId = this.miniappSessionService.fromRequestContext(requestContext).userId;
    return this.readFileByUserId(userId);
  }

  async readFileByUserId(userId: string) {
    const file = await this.prisma.file.findFirst({
      where: { ownerType: 'user', ownerId: userId, purpose: 'profile_avatar' },
      orderBy: { createdAt: 'desc' },
    });
    if (!file) {
      throw new NotFoundException({ success: false, error: { code: 'MINIAPP_PROFILE_AVATAR_NOT_FOUND', message: '头像不存在' } });
    }
    return this.materialAccessService.readDevMaterial(file.id);
  }

  async readCurrentThumbnail(requestContext: RequestContext, width: 128 | 256) {
    const userId = this.miniappSessionService.fromRequestContext(requestContext).userId;
    const file = await this.prisma.file.findFirst({
      where: { ownerType: 'user', ownerId: userId, purpose: 'profile_avatar' },
      orderBy: { createdAt: 'desc' },
    });
    if (!file) {
      throw new NotFoundException({ success: false, error: { code: 'MINIAPP_PROFILE_AVATAR_NOT_FOUND', message: '头像不存在' } });
    }
    return this.materialAccessService.readDevMaterialThumbnail(file.id, width);
  }
}

function normalizeFileName(value: unknown): string {
  const fileName = normalizeText(value, '头像文件名无效');
  if (fileName.includes('/') || fileName.includes('\\')) {
    throw new BadRequestException('头像文件名无效');
  }
  return fileName;
}

function normalizeMimeType(value: unknown): string {
  const mimeType = normalizeText(value, '头像图片格式无效').toLowerCase();
  if (!AVATAR_ALLOWED_MIME_TYPES.some((allowedMimeType) => allowedMimeType === mimeType)) {
    throw new BadRequestException('头像图片格式无效');
  }
  return mimeType;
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

function toAvatarDto(file: { id: string; fileName: string; mimeType: string | null; fileSize: number | null }, thumbnailWidths: Set<number>): MiniappProfileAvatarDto {
  return {
    fileId: file.id,
    fileName: file.fileName,
    mimeType: file.mimeType ?? '',
    fileSize: file.fileSize ?? 0,
    readUrl: '/api/v1/miniapp/profile/avatar/file',
    ...(thumbnailWidths.has(128) ? { thumbnail128Url: '/api/v1/miniapp/profile/avatar/thumbnail/128' } : {}),
    ...(thumbnailWidths.has(256) ? { thumbnail256Url: '/api/v1/miniapp/profile/avatar/thumbnail/256' } : {}),
  };
}
