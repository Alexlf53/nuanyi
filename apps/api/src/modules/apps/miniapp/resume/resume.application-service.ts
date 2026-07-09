import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { ResumeLeadDomainService } from '../../../domain/applications/resume-lead.domain-service';
import { MaterialAccessService } from '../../../foundation/files/material-access.service';
import { toPublicResume } from '../../resume-lead.mapper';
import {
  CreateMiniappResumeAttachmentRequestDto,
  MiniappAddressDto,
  MiniappJobExpectationsDto,
  PrepareMiniappResumeAttachmentUploadResultDto,
  SaveMiniappJobExpectationRequestDto,
  MiniappResumeAttachmentUploadResultDto,
  MiniappResumeDto,
  SaveMiniappResumeRequestDto,
} from './resume.dto';

@Injectable()
export class MiniappResumeApplicationService {
  constructor(
    @Inject(ResumeLeadDomainService)
    private readonly domainService: ResumeLeadDomainService,
    @Inject(MaterialAccessService)
    private readonly materialAccessService: MaterialAccessService,
  ) {}

  getCurrent(scope: { userId: string | undefined }): MiniappResumeDto {
    return toPublicResume(this.domainService.getCurrentResume(scope));
  }

  saveCurrent(scope: { userId: string | undefined }, body: SaveMiniappResumeRequestDto): MiniappResumeDto {
    return toPublicResume(this.domainService.saveCurrentResume(scope, body));
  }

  listJobExpectations(scope: { userId: string | undefined }): MiniappJobExpectationsDto {
    return { items: this.domainService.listJobExpectations(scope) };
  }

  createJobExpectation(
    scope: { userId: string | undefined },
    body: SaveMiniappJobExpectationRequestDto,
  ): Promise<MiniappJobExpectationsDto> {
    return this.domainService.createJobExpectation(scope, body).then((items) => ({ items }));
  }

  updateJobExpectation(
    scope: { userId: string | undefined },
    expectationId: string,
    body: SaveMiniappJobExpectationRequestDto,
  ): Promise<MiniappJobExpectationsDto> {
    return this.domainService.updateJobExpectation(scope, expectationId, body).then((items) => ({ items }));
  }

  deleteJobExpectation(scope: { userId: string | undefined }, expectationId: string): Promise<MiniappJobExpectationsDto> {
    return this.domainService.deleteJobExpectation(scope, expectationId).then((items) => ({ items }));
  }

  setCurrentJobExpectation(scope: { userId: string | undefined }, expectationId: string): Promise<MiniappJobExpectationsDto> {
    return this.domainService.setCurrentJobExpectation(scope, expectationId).then((items) => ({ items }));
  }

  getCurrentAddress(scope: { userId: string | undefined }): MiniappAddressDto {
    return this.domainService.getCurrentAddress(scope);
  }

  saveCurrentAddress(scope: { userId: string | undefined }, body: MiniappAddressDto): Promise<MiniappAddressDto> {
    return this.domainService.saveCurrentAddress(scope, body);
  }

  prepareUploadAttachment(
    scope: { userId: string | undefined },
    body: CreateMiniappResumeAttachmentRequestDto,
  ): PrepareMiniappResumeAttachmentUploadResultDto {
    const userId = requireUserId(scope.userId);
    const fileName = normalizeAttachmentFileName(body.fileName);
    const fileType = normalizeAttachmentMimeType(body.fileType);
    const fileSize = normalizeAttachmentFileSize(body.fileSize);
    return {
      ...this.materialAccessService.createDevUploadPreparation({ userId, fileName, mimeType: fileType, fileSize }),
      allowedMimeTypes: [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      ],
      note: '开发态简历附件上传准备口仅用于当前前端接线。',
    };
  }

  async uploadAttachment(
    scope: { userId: string | undefined },
    body: CreateMiniappResumeAttachmentRequestDto,
  ): Promise<MiniappResumeAttachmentUploadResultDto> {
    const userId = requireUserId(scope.userId);
    const fileName = normalizeAttachmentFileName(body.fileName);
    const fileType = normalizeAttachmentMimeType(body.fileType);
    const fileSize = normalizeAttachmentFileSize(body.fileSize);
    const upload = this.materialAccessService.createDevUploadResult({ userId, fileName, mimeType: fileType, fileSize });
    const resume = await this.domainService.saveCurrentResumeAttachment(scope, {
      fileName,
      fileType,
      fileSize,
      fileUrl: upload.fileUrl,
    });
    const attachment = resume.attachments[0];
    if (!attachment) {
      throw new BadRequestException('简历附件上传失败');
    }
    return {
      attachmentId: attachment.attachmentId,
      fileName: attachment.fileName,
      fileType: attachment.fileType,
      fileSize: attachment.fileSize,
      uploadedAt: attachment.uploadedAt,
      downloadUrl: upload.fileUrl,
    };
  }
}

function requireUserId(userId: string | undefined): string {
  const normalized = userId?.trim();
  if (!normalized) throw new BadRequestException('用户登录状态必填');
  return normalized;
}

function normalizeAttachmentFileName(fileName: string | undefined): string {
  const normalized = fileName?.trim() ?? '';
  const lower = normalized.toLowerCase();
  if (!normalized || normalized.includes('/') || normalized.includes('\\')) {
    throw new BadRequestException('简历附件文件名无效');
  }
  if (!lower.endsWith('.pdf') && !lower.endsWith('.doc') && !lower.endsWith('.docx')) {
    throw new BadRequestException('简历附件格式无效');
  }
  return normalized;
}

function normalizeAttachmentMimeType(fileType: string | undefined): string {
  const normalized = fileType?.trim() ?? '';
  if (
    normalized !== 'application/pdf' &&
    normalized !== 'application/msword' &&
    normalized !== 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    throw new BadRequestException('简历附件格式无效');
  }
  return normalized;
}

function normalizeAttachmentFileSize(fileSize: number | undefined): number {
  if (!Number.isFinite(fileSize) || !fileSize || fileSize <= 0 || fileSize > 10 * 1024 * 1024) {
    throw new BadRequestException('简历附件大小无效');
  }
  return Math.floor(fileSize);
}
