import { existsSync, mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { homedir } from 'node:os';

import { Injectable, NotFoundException } from '@nestjs/common';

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
  private readonly rootDirectory = resolve(
    process.env.NUNYI_API_DEV_MATERIAL_STORAGE_DIR?.trim() || join(homedir(), '.nuanyi', 'dev-materials'),
  );

  createUploadSession(uploadToken: string, session: Omit<DevUploadSession, 'uploaded' | 'consumed'>): void {
    this.assertPathInput(session.userId, session.fileName);
    mkdirSync(this.sessionDirectory(), { recursive: true });
    writeFileSync(this.sessionPath(uploadToken), JSON.stringify({ ...session, uploaded: false, consumed: false }), 'utf8');
  }

  store(uploadToken: string, userId: string, fileName: string, bytes: Buffer): DevUploadSession {
    const session = this.readUploadSession(uploadToken);
    this.assertPathInput(userId, fileName);
    if (session.userId !== userId || session.fileName !== fileName) {
      throw createAuthHttpException(403, 'MATERIAL_UPLOAD_DEV_SCOPE_MISMATCH', '开发态上传路径无权访问');
    }
    if (new Date(session.expiresAt).getTime() < Date.now()) {
      throw createAuthHttpException(403, 'MATERIAL_UPLOAD_DEV_TOKEN_EXPIRED', '开发态上传凭证已过期');
    }
    if (session.uploaded) {
      throw createAuthHttpException(403, 'MATERIAL_UPLOAD_DEV_TOKEN_USED', '开发态上传凭证已使用');
    }
    if (session.fileSize !== undefined && bytes.length !== session.fileSize) {
      throw createAuthHttpException(403, 'MATERIAL_UPLOAD_DEV_SIZE_MISMATCH', '开发态上传文件大小不匹配');
    }

    const filePath = this.filePath(session.userId, session.fileName);
    mkdirSync(resolve(filePath, '..'), { recursive: true });
    const temporaryPath = `${filePath}.uploading`;
    writeFileSync(temporaryPath, bytes);
    renameSync(temporaryPath, filePath);
    const deletedPath = `${filePath}.deleted`;
    if (existsSync(deletedPath)) unlinkSync(deletedPath);
    writeFileSync(this.metadataPath(session.userId, session.fileName), JSON.stringify({ mimeType: session.mimeType }), 'utf8');
    // 上传状态与字节同目录持久化，重启后仍需拒绝同 token 覆盖已写入的材料。
    writeFileSync(this.sessionPath(uploadToken), JSON.stringify({ ...session, uploaded: true }), 'utf8');
    return session;
  }

  readByPublicUrl(fileUrl: string): { bytes: Buffer; mimeType: string } | null {
    const parsed = this.parsePublicUrl(fileUrl);
    if (!parsed) return null;
    const filePath = this.filePath(parsed.userId, parsed.fileName);
    const readablePath = existsSync(filePath) ? filePath : this.deletingPath(filePath);
    if (!existsSync(readablePath)) return null;
    const metadataPath = this.metadataPath(parsed.userId, parsed.fileName);
    const readableMetadataPath = existsSync(metadataPath) ? metadataPath : this.deletingPath(metadataPath);
    const metadata = existsSync(readableMetadataPath)
      ? JSON.parse(readFileSync(readableMetadataPath, 'utf8')) as { mimeType?: string }
      : {};
    return { bytes: readFileSync(readablePath), mimeType: metadata.mimeType || 'application/octet-stream' };
  }

  delete(uploadToken: string): void {
    this.stageDelete(uploadToken);
    this.finalizeDelete(uploadToken);
  }

  stageDelete(uploadToken: string): void {
    const session = this.readUploadSession(uploadToken);
    const filePath = this.filePath(session.userId, session.fileName);
    if (!existsSync(filePath)) {
      throw new NotFoundException({ success: false, error: { code: 'MATERIAL_DEV_FILE_NOT_FOUND', message: '开发态材料不存在' } });
    }
    renameSync(filePath, this.deletingPath(filePath));
    const metadataPath = this.metadataPath(session.userId, session.fileName);
    if (existsSync(metadataPath)) renameSync(metadataPath, this.deletingPath(metadataPath));
  }

  finalizeDelete(uploadToken: string): void {
    const session = this.readUploadSession(uploadToken);
    const filePath = this.filePath(session.userId, session.fileName);
    const stagedFilePath = this.deletingPath(filePath);
    if (existsSync(stagedFilePath)) unlinkSync(stagedFilePath);
    const metadataPath = this.metadataPath(session.userId, session.fileName);
    const stagedMetadataPath = this.deletingPath(metadataPath);
    if (existsSync(stagedMetadataPath)) unlinkSync(stagedMetadataPath);
    writeFileSync(`${filePath}.deleted`, 'deleted', 'utf8');
  }

  rollbackDelete(uploadToken: string): void {
    const session = this.readUploadSession(uploadToken);
    const filePath = this.filePath(session.userId, session.fileName);
    const stagedFilePath = this.deletingPath(filePath);
    if (existsSync(stagedFilePath)) renameSync(stagedFilePath, filePath);
    const metadataPath = this.metadataPath(session.userId, session.fileName);
    const stagedMetadataPath = this.deletingPath(metadataPath);
    if (existsSync(stagedMetadataPath)) renameSync(stagedMetadataPath, metadataPath);
  }

  consumeUploaded(uploadToken: string, userId: string, fileId: string, fileName: string, mimeType: string, fileSize: number): DevUploadSession {
    const session = this.readUploadSession(uploadToken);
    this.assertUploadedSession(session, userId, fileId, fileName, mimeType, fileSize);
    const consumed = { ...session, consumed: true };
    writeFileSync(this.sessionPath(uploadToken), JSON.stringify(consumed), 'utf8');
    return consumed;
  }

  releaseConsumed(uploadToken: string): void {
    const session = this.readUploadSession(uploadToken);
    if (!session.consumed) return;
    writeFileSync(this.sessionPath(uploadToken), JSON.stringify({ ...session, consumed: false }), 'utf8');
  }

  requireUploaded(uploadToken: string, userId: string, fileId: string, fileName: string, mimeType: string, fileSize: number): DevUploadSession {
    const session = this.readUploadSession(uploadToken);
    this.assertUploadedSession(session, userId, fileId, fileName, mimeType, fileSize);
    return session;
  }

  private assertUploadedSession(session: DevUploadSession, userId: string, fileId: string, fileName: string, mimeType: string, fileSize: number): void {
    if (new Date(session.expiresAt).getTime() < Date.now()) {
      throw createAuthHttpException(403, 'MATERIAL_UPLOAD_DEV_TOKEN_EXPIRED', '开发态上传凭证已过期');
    }
    if (session.consumed) {
      throw createAuthHttpException(403, 'MATERIAL_UPLOAD_DEV_TOKEN_USED', '开发态上传凭证已使用');
    }
    if (!session.uploaded || session.userId !== userId || session.fileId !== fileId || session.fileName !== fileName || session.mimeType !== mimeType || session.fileSize !== fileSize) {
      throw createAuthHttpException(403, 'MATERIAL_UPLOAD_DEV_SCOPE_MISMATCH', '开发态上传凭证无权访问');
    }
  }

  wasDeleted(fileUrl: string): boolean {
    const parsed = this.parsePublicUrl(fileUrl);
    return !!parsed && existsSync(`${this.filePath(parsed.userId, parsed.fileName)}.deleted`);
  }

  private readUploadSession(uploadToken: string): DevUploadSession {
    if (!uploadToken?.trim() || !existsSync(this.sessionPath(uploadToken))) {
      throw createAuthHttpException(403, 'MATERIAL_UPLOAD_DEV_TOKEN_INVALID', '开发态上传凭证无效');
    }
    return JSON.parse(readFileSync(this.sessionPath(uploadToken), 'utf8')) as DevUploadSession;
  }

  private parsePublicUrl(fileUrl: string): { userId: string; fileName: string } | null {
    const match = fileUrl.match(/^\/materials\/dev\/([^/]+)\/([^/]+)$/);
    if (!match) return null;
    const userId = decodeURIComponent(match[1]);
    const fileName = decodeURIComponent(match[2]);
    this.assertPathInput(userId, fileName);
    return { userId, fileName };
  }

  private filePath(userId: string, fileName: string): string {
    this.assertPathInput(userId, fileName);
    return join(this.rootDirectory, encodeURIComponent(userId), encodeURIComponent(fileName));
  }

  private metadataPath(userId: string, fileName: string): string {
    return `${this.filePath(userId, fileName)}.metadata.json`;
  }

  private deletingPath(path: string): string {
    return `${path}.deleting`;
  }

  private sessionDirectory(): string {
    return join(this.rootDirectory, '.upload-sessions');
  }

  private sessionPath(uploadToken: string): string {
    if (!uploadToken?.trim() || uploadToken.includes('/') || uploadToken.includes('\\')) {
      throw createAuthHttpException(403, 'MATERIAL_UPLOAD_DEV_TOKEN_INVALID', '开发态上传凭证无效');
    }
    return join(this.sessionDirectory(), encodeURIComponent(uploadToken));
  }

  private assertPathInput(userId: string, fileName: string): void {
    if (!userId?.trim() || userId === '.' || userId === '..' || userId.includes('/') || userId.includes('\\') || !fileName?.trim() || fileName.includes('/') || fileName.includes('\\') || fileName === '.' || fileName === '..') {
      throw createAuthHttpException(403, 'MATERIAL_UPLOAD_DEV_INVALID_REQUEST', '开发态材料上传请求无效');
    }
  }
}
