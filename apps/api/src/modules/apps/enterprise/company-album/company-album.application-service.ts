import { Inject, Injectable } from '@nestjs/common';
import {
  companyAlbumDisplayMeta,
  CommitCompanyAlbumUploadRequestDto,
  CompanyAlbumDeleteResultDto,
  CompanyAlbumItemDto,
  CompanyAlbumListDto,
  CompanyAlbumReorderRequestDto,
  PrepareCompanyAlbumUploadRequestDto,
  PrepareCompanyAlbumUploadResultDto,
} from '@nuanyi/shared-kernel';

import { EnterpriseSessionScope } from '../../../foundation/auth/enterprise-session.service';
import { CompanyAlbumPrismaRepository } from '../../../foundation/files/company-album.prisma-repository';
import { MaterialAccessService } from '../../../foundation/files/material-access.service';
import {
  createCompanyAlbumForbiddenError,
  createCompanyAlbumInvalidRequestError,
  createCompanyAlbumNotFoundError,
} from './company-album-error-response';

@Injectable()
export class EnterpriseCompanyAlbumApplicationService {
  constructor(
    @Inject(CompanyAlbumPrismaRepository)
    private readonly repository: CompanyAlbumPrismaRepository,
    @Inject(MaterialAccessService)
    private readonly materialAccessService: MaterialAccessService,
  ) {}

  async list(session: EnterpriseSessionScope): Promise<CompanyAlbumListDto> {
    return { items: (await this.repository.listByCompanyId(session.companyId)).map(toCompanyAlbumItemDto) };
  }

  async get(session: EnterpriseSessionScope, albumItemId: string): Promise<CompanyAlbumItemDto> {
    const item = await this.findScopedItem(session.companyId, albumItemId);
    return toCompanyAlbumItemDto(item);
  }

  async prepareUpload(
    session: EnterpriseSessionScope,
    input: PrepareCompanyAlbumUploadRequestDto,
  ): Promise<PrepareCompanyAlbumUploadResultDto> {
    const fileName = normalizeFileName(input.fileName);
    const mimeType = normalizeMimeType(input.mimeType);
    const fileSize = normalizeFileSize(input.fileSize);
    const preparation = await this.materialAccessService.createDevUploadPreparation({
        userId: session.companyId,
        fileName,
        mimeType,
        fileSize,
      });
    return {
      ...preparation,
      fileName,
      mimeType,
      fileSize,
      note: '开发态企业相册上传准备口仅用于当前前端接线。',
    };
  }

  async submit(
    session: EnterpriseSessionScope,
    input: CommitCompanyAlbumUploadRequestDto,
  ): Promise<CompanyAlbumItemDto> {
    const items = await this.repository.listByCompanyId(session.companyId);
    if (items.length >= companyAlbumDisplayMeta.maxItems) {
      throw createCompanyAlbumInvalidRequestError('企业相册图片数量已达上限');
    }

    await this.materialAccessService.requireUploadedDevMaterial({
      uploadToken: input.uploadToken,
      userId: session.companyId,
      fileId: input.fileId,
      fileName: input.fileName,
      mimeType: input.mimeType,
      fileSize: input.fileSize,
    });
    const expectedFileUrl = `/materials/dev/${encodeURIComponent(session.companyId)}/${encodeURIComponent(input.fileName)}`;
    if (input.fileUrl !== expectedFileUrl) {
      throw createCompanyAlbumInvalidRequestError('企业相册文件地址无效');
    }

    const created = await this.repository.create(session.companyId, {
      uploadToken: input.uploadToken,
      fileId: normalizeFileId(input.fileId),
      fileName: normalizeFileName(input.fileName),
      fileUrl: normalizeFileUrl(input.fileUrl, session.companyId),
      mimeType: normalizeMimeType(input.mimeType),
      fileSize: normalizeFileSize(input.fileSize),
    });
    return toCompanyAlbumItemDto(created);
  }

  async delete(session: EnterpriseSessionScope, albumItemId: string): Promise<CompanyAlbumDeleteResultDto> {
    const item = await this.findScopedItem(session.companyId, albumItemId);
    await this.repository.delete(item.id);
    await this.materialAccessService.deleteDevUpload(item.uploadToken);
    return { albumItemId: item.id };
  }

  async readFile(session: EnterpriseSessionScope, albumItemId: string) {
    const item = await this.findScopedItem(session.companyId, albumItemId);
    return this.materialAccessService.readDevMaterial(item.fileId);
  }

  async reorder(
    session: EnterpriseSessionScope,
    input: CompanyAlbumReorderRequestDto,
  ): Promise<CompanyAlbumListDto> {
    const albumItemIds = normalizeAlbumItemIds(input.albumItemIds);
    const requestedItems = await this.repository.findByIds(albumItemIds);
    if (requestedItems.some((item) => item.companyId !== session.companyId)) {
      throw createCompanyAlbumForbiddenError();
    }
    if (requestedItems.length !== albumItemIds.length) {
      throw createCompanyAlbumNotFoundError();
    }

    const currentItems = await this.repository.listByCompanyId(session.companyId);
    if (currentItems.length !== albumItemIds.length) {
      throw createCompanyAlbumInvalidRequestError('企业相册排序必须包含当前企业全部图片');
    }
    const reordered = await this.repository.reorder(session.companyId, albumItemIds);
    return { items: reordered.map(toCompanyAlbumItemDto) };
  }

  private async findScopedItem(companyId: string, albumItemId: string) {
    const item = await this.repository.findById(albumItemId);
    if (!item) {
      throw createCompanyAlbumNotFoundError();
    }
    if (item.companyId !== companyId) {
      throw createCompanyAlbumForbiddenError();
    }
    return item;
  }
}

function normalizeFileId(fileId: string): string {
  const normalized = fileId?.trim();
  if (!normalized) {
    throw createCompanyAlbumInvalidRequestError('企业相册文件标识无效');
  }
  return normalized;
}

function normalizeFileName(fileName: string): string {
  const normalized = fileName?.trim();
  if (!normalized || normalized.includes('/') || normalized.includes('\\')) {
    throw createCompanyAlbumInvalidRequestError('企业相册文件名无效');
  }
  return normalized;
}

function normalizeMimeType(mimeType: string): string {
  const normalized = mimeType?.trim();
  if (!normalized || !companyAlbumDisplayMeta.allowedMimeTypes.includes(normalized)) {
    throw createCompanyAlbumInvalidRequestError('企业相册图片格式无效');
  }
  return normalized;
}

function normalizeFileSize(fileSize: number): number {
  if (!Number.isInteger(fileSize) || fileSize <= 0 || fileSize > companyAlbumDisplayMeta.maxFileSizeBytes) {
    throw createCompanyAlbumInvalidRequestError('企业相册图片大小无效');
  }
  return fileSize;
}

function normalizeFileUrl(fileUrl: string, companyId: string): string {
  const normalized = fileUrl?.trim();
  const expectedPrefix = `/materials/dev/${encodeURIComponent(companyId)}/`;
  if (!normalized?.startsWith(expectedPrefix)) {
    throw createCompanyAlbumInvalidRequestError('企业相册文件地址无效');
  }
  return normalized;
}

function normalizeAlbumItemIds(albumItemIds: string[]): string[] {
  if (!Array.isArray(albumItemIds) || albumItemIds.length === 0) {
    throw createCompanyAlbumInvalidRequestError('企业相册排序参数无效');
  }
  const normalized = albumItemIds.map((albumItemId) => albumItemId?.trim());
  if (normalized.some((albumItemId) => !albumItemId) || new Set(normalized).size !== normalized.length) {
    throw createCompanyAlbumInvalidRequestError('企业相册排序参数无效');
  }
  return normalized;
}

function toCompanyAlbumItemDto(item: {
  id: string;
  displayOrder: number;
  createdAt: Date;
  file: { id: string; fileName: string; publicUrl: string; mimeType: string | null; fileSize: number | null };
}): CompanyAlbumItemDto {
  return {
    albumItemId: item.id,
    fileId: item.file.id,
    fileName: item.file.fileName,
    readUrl: `/api/v1/enterprise/company/album/${encodeURIComponent(item.id)}/file`,
    mimeType: item.file.mimeType ?? '',
    fileSize: item.file.fileSize ?? 0,
    sortOrder: item.displayOrder,
    createdAt: item.createdAt.toISOString(),
  };
}
