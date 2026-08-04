import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import sharp from 'sharp';
import {
  materialUploadErrorCodes,
  miniappImageUploadMaxFileSizeBytes,
} from '@nuanyi/shared-kernel';

import { PrismaService } from '../database/prisma.service';
import { createAuthHttpException } from '../auth/auth-error-response';

interface DevUploadSession {
  fileId: string;
  userId: string;
  fileName: string;
  mimeType?: string;
  fileSize?: number;
  expiresAt: string;
  uploaded: boolean;
  consumed: boolean;
}

const contentValidatedMimeTypes = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
] as const;

type ContentValidatedMimeType = (typeof contentValidatedMimeTypes)[number];
const thumbnailWidths = [128, 256] as const;

@Injectable()
export class DevMaterialStorageService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async createUploadSession(uploadToken: string, session: Omit<DevUploadSession, 'uploaded' | 'consumed'>): Promise<void> {
    this.assertPathInput(session.userId, session.fileName);
    await this.prisma.devMaterialUploadSession.create({
      data: { uploadToken, ...session, expiresAt: new Date(session.expiresAt) },
    });
  }

  async store(uploadToken: string, userId: string, fileName: string, bytes: Buffer): Promise<DevUploadSession> {
    const session = await this.readUploadSession(uploadToken);
    this.assertPathInput(userId, fileName);
    this.assertFileSize(bytes.length);
    this.assertWritableSession(session, userId, fileName, bytes.length);
    this.assertDeclaredMimeTypeMatchesContent(session.mimeType, bytes);
    const thumbnails = await createThumbnails(session.mimeType, bytes);
    await this.prisma.$transaction([
      this.prisma.materialContent.upsert({
        where: { fileId: session.fileId },
        create: { fileId: session.fileId, bytes, mimeType: session.mimeType ?? 'application/octet-stream' },
        update: { bytes, mimeType: session.mimeType ?? 'application/octet-stream' },
      }),
      this.prisma.devMaterialUploadSession.update({ where: { uploadToken }, data: { uploaded: true } }),
      ...thumbnails.map((thumbnail) => this.prisma.materialThumbnail.upsert({
        where: { fileId_width: { fileId: session.fileId, width: thumbnail.width } },
        create: { fileId: session.fileId, width: thumbnail.width, bytes: thumbnail.bytes, mimeType: thumbnail.mimeType },
        update: { bytes: thumbnail.bytes, mimeType: thumbnail.mimeType },
      })),
    ]);
    return { ...session, uploaded: true };
  }

  async readByFileId(fileId: string): Promise<{ bytes: Buffer; mimeType: string } | null> {
    const content = await this.prisma.materialContent.findUnique({ where: { fileId } });
    return content ? { bytes: Buffer.from(content.bytes), mimeType: content.mimeType } : null;
  }

  async readThumbnailByFileId(fileId: string, width: 128 | 256): Promise<{ bytes: Buffer; mimeType: string } | null> {
    const thumbnail = await this.prisma.materialThumbnail.findUnique({ where: { fileId_width: { fileId, width } } });
    return thumbnail ? { bytes: Buffer.from(thumbnail.bytes), mimeType: thumbnail.mimeType } : null;
  }

  async ensureThumbnailByFileId(fileId: string, width: 128 | 256): Promise<{ bytes: Buffer; mimeType: string } | null> {
    const existing = await this.readThumbnailByFileId(fileId, width);
    if (existing) return existing;

    const material = await this.readByFileId(fileId);
    if (!material || !material.mimeType.startsWith('image/')) return null;

    const thumbnail = await createThumbnail(material.mimeType, material.bytes, width);
    await this.prisma.materialThumbnail.upsert({
      where: { fileId_width: { fileId, width } },
      create: { fileId, width, bytes: thumbnail.bytes, mimeType: thumbnail.mimeType },
      update: { bytes: thumbnail.bytes, mimeType: thumbnail.mimeType },
    });
    return thumbnail;
  }

  async delete(uploadToken: string): Promise<void> {
    const session = await this.readUploadSession(uploadToken);
    await this.prisma.$transaction([
      this.prisma.materialContent.deleteMany({ where: { fileId: session.fileId } }),
      this.prisma.materialThumbnail.deleteMany({ where: { fileId: session.fileId } }),
      this.prisma.devMaterialUploadSession.delete({ where: { uploadToken } }),
    ]);
  }

  async consumeUploaded(uploadToken: string, userId: string, fileId: string, fileName: string, mimeType: string, fileSize: number): Promise<DevUploadSession> {
    const session = await this.readUploadSession(uploadToken);
    this.assertUploadedSession(session, userId, fileId, fileName, mimeType, fileSize);
    await this.prisma.devMaterialUploadSession.update({ where: { uploadToken }, data: { consumed: true } });
    return { ...session, consumed: true };
  }

  async releaseConsumed(uploadToken: string): Promise<void> {
    await this.prisma.devMaterialUploadSession.update({ where: { uploadToken }, data: { consumed: false } });
  }

  async requireUploaded(uploadToken: string, userId: string, fileId: string, fileName: string, mimeType: string, fileSize: number): Promise<DevUploadSession> {
    const session = await this.readUploadSession(uploadToken);
    this.assertUploadedSession(session, userId, fileId, fileName, mimeType, fileSize);
    return session;
  }

  private async readUploadSession(uploadToken: string): Promise<DevUploadSession> {
    const session = await this.prisma.devMaterialUploadSession.findUnique({ where: { uploadToken } });
    if (!session) throw createAuthHttpException(403, 'MATERIAL_UPLOAD_DEV_TOKEN_INVALID', '开发态上传凭证无效');
    return {
      fileId: session.fileId,
      userId: session.userId,
      fileName: session.fileName,
      mimeType: session.mimeType ?? undefined,
      fileSize: session.fileSize ?? undefined,
      expiresAt: session.expiresAt.toISOString(),
      uploaded: session.uploaded,
      consumed: session.consumed,
    };
  }

  private assertWritableSession(session: DevUploadSession, userId: string, fileName: string, size: number): void {
    if (session.userId !== userId || session.fileName !== fileName || new Date(session.expiresAt).getTime() < Date.now() || session.uploaded || (session.fileSize !== undefined && session.fileSize !== size)) {
      throw createAuthHttpException(403, 'MATERIAL_UPLOAD_DEV_SCOPE_MISMATCH', '开发态上传凭证无权访问');
    }
  }

  private assertFileSize(size: number): void {
    if (size > miniappImageUploadMaxFileSizeBytes) {
      throw createAuthHttpException(400, materialUploadErrorCodes.FileSizeExceeded, '上传文件大小超过限制');
    }
  }

  private assertDeclaredMimeTypeMatchesContent(mimeType: string | undefined, bytes: Buffer): void {
    if (!isContentValidatedMimeType(mimeType)) {
      return;
    }

    const detectedMimeType = detectContentMimeType(bytes);
    if (!detectedMimeType) {
      throw createAuthHttpException(400, materialUploadErrorCodes.FileTypeInvalid, '上传文件类型无效');
    }
    if (detectedMimeType !== mimeType) {
      throw createAuthHttpException(400, materialUploadErrorCodes.FileTypeMismatch, '上传文件类型与声明不一致');
    }
  }

  private assertUploadedSession(session: DevUploadSession, userId: string, fileId: string, fileName: string, mimeType: string, fileSize: number): void {
    if (new Date(session.expiresAt).getTime() < Date.now() || session.consumed || !session.uploaded || session.userId !== userId || session.fileId !== fileId || session.fileName !== fileName || session.mimeType !== mimeType || session.fileSize !== fileSize) {
      throw createAuthHttpException(403, 'MATERIAL_UPLOAD_DEV_SCOPE_MISMATCH', '开发态上传凭证无权访问');
    }
  }

  private assertPathInput(userId: string, fileName: string): void {
    if (!userId.trim() || !fileName.trim() || userId.includes('/') || userId.includes('\\') || fileName.includes('/') || fileName.includes('\\')) {
      throw new NotFoundException({ success: false, error: { code: 'MATERIAL_UPLOAD_DEV_INVALID_REQUEST', message: '开发态材料上传请求无效' } });
    }
  }
}

async function createThumbnails(mimeType: string | undefined, bytes: Buffer): Promise<Array<{ width: 128 | 256; bytes: Buffer; mimeType: string }>> {
  if (!mimeType?.startsWith('image/')) return [];
  return Promise.all(thumbnailWidths.map((width) => createThumbnail(mimeType, bytes, width)));
}

async function createThumbnail(mimeType: string, bytes: Buffer, width: 128 | 256): Promise<{ width: 128 | 256; bytes: Buffer; mimeType: string }> {
  try {
    return {
      width,
      bytes: await sharp(bytes).resize(width, width, { fit: 'inside', withoutEnlargement: true }).toBuffer(),
      mimeType,
    };
  } catch {
    throw new BadRequestException({
      success: false,
      error: { code: materialUploadErrorCodes.FileTypeInvalid, message: '上传文件类型无效' },
    });
  }
}

function isContentValidatedMimeType(mimeType: string | undefined): mimeType is ContentValidatedMimeType {
  return contentValidatedMimeTypes.some((candidate) => candidate === mimeType);
}

function detectContentMimeType(bytes: Buffer): ContentValidatedMimeType | undefined {
  if (bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'image/jpeg';
  if (bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (bytes.subarray(0, 4).equals(Buffer.from('RIFF')) && bytes.subarray(8, 12).equals(Buffer.from('WEBP'))) return 'image/webp';
  if (bytes.subarray(0, 5).equals(Buffer.from('%PDF-'))) return 'application/pdf';
  return undefined;
}
