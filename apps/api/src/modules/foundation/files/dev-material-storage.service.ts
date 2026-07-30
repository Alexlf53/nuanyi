import { Inject, Injectable, NotFoundException } from '@nestjs/common';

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
    this.assertWritableSession(session, userId, fileName, bytes.length);
    await this.prisma.$transaction([
      this.prisma.materialContent.upsert({
        where: { fileId: session.fileId },
        create: { fileId: session.fileId, bytes, mimeType: session.mimeType ?? 'application/octet-stream' },
        update: { bytes, mimeType: session.mimeType ?? 'application/octet-stream' },
      }),
      this.prisma.devMaterialUploadSession.update({ where: { uploadToken }, data: { uploaded: true } }),
    ]);
    return { ...session, uploaded: true };
  }

  async readByFileId(fileId: string): Promise<{ bytes: Buffer; mimeType: string } | null> {
    const content = await this.prisma.materialContent.findUnique({ where: { fileId } });
    return content ? { bytes: Buffer.from(content.bytes), mimeType: content.mimeType } : null;
  }

  async delete(uploadToken: string): Promise<void> {
    const session = await this.readUploadSession(uploadToken);
    await this.prisma.$transaction([
      this.prisma.materialContent.deleteMany({ where: { fileId: session.fileId } }),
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
