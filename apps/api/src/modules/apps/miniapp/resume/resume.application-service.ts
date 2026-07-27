import { BadRequestException, ForbiddenException, Inject, Injectable } from '@nestjs/common';
import { ResumeLeadDomainService } from '../../../domain/applications/resume-lead.domain-service';
import type { ResumeRecord } from '../../../domain/applications/resume-lead.contracts';
import { MiniappJobExpectationDomainService } from '../../../domain/applications/miniapp-job-expectation.domain-service';
import { MaterialAccessService } from '../../../foundation/files/material-access.service';
import { MiniappSessionService } from '../../../foundation/auth/miniapp-session.service';
import { RequestContext } from '../../../foundation/auth/request-context';
import { PrismaService } from '../../../foundation/database/prisma.service';
import { AddressCoordinateResolverService, createLocationGeocodingHttpException } from '../../../foundation/location/location-geocoding.provider';
import { toPublicResume } from '../../resume-lead.mapper';
import { MiniappProfileAvatarApplicationService } from '../profile/profile-avatar.application-service';
import {
  CreateMiniappResumeAttachmentRequestDto,
  PrepareMiniappResumeAttachmentRequestDto,
  MiniappAddressDto,
  MiniappAddressReadDto,
  MiniappAddressProfileDto,
  MiniappAddressProfileReadDto,
  MiniappCurrentJobExpectationProfileDto,
  MiniappJobExpectationsDto,
  PrepareMiniappResumeAttachmentUploadResultDto,
  SaveMiniappJobExpectationSegmentRequestDto,
  SaveMiniappJobExpectationRequestDto,
  MiniappResumeAttachmentUploadResultDto,
  MiniappResumeAttachmentDto,
  MiniappResumeDto,
  SaveMiniappResumeRequestDto,
  normalizeCoordinateSystem,
  normalizeMiniappResumeExperienceInput,
} from './resume.dto';

function validateMiniappResumeInput(body: SaveMiniappResumeRequestDto) {
  const wechat = body.basicInfo?.wechat;
  if (wechat !== undefined && wechat.length > 20) {
    throw new BadRequestException('微信号不能超过20个字符');
  }
}

@Injectable()
export class MiniappResumeApplicationService {
  constructor(
    @Inject(ResumeLeadDomainService)
    private readonly domainService: ResumeLeadDomainService,
    @Inject(MaterialAccessService)
    private readonly materialAccessService: MaterialAccessService,
    @Inject(MiniappSessionService)
    private readonly miniappSessionService: MiniappSessionService = new MiniappSessionService(),
    @Inject(PrismaService)
    private readonly prisma: PrismaService,
    @Inject(MiniappJobExpectationDomainService)
    private readonly jobExpectationService: MiniappJobExpectationDomainService,
    @Inject(AddressCoordinateResolverService)
    private readonly coordinateResolver: AddressCoordinateResolverService,
    @Inject(MiniappProfileAvatarApplicationService)
    private readonly avatarApplicationService: MiniappProfileAvatarApplicationService,
  ) {}

  getCurrent(scope: { userId: string | undefined }): MiniappResumeDto {
    return toPublicResume(this.domainService.getCurrentResume(scope), null);
  }

  async getCurrentRuntime(scope: { userId: string | undefined }): Promise<MiniappResumeDto> {
    const resume = await this.domainService.getCurrentResumeRuntime(scope);
    return toPublicResume(resume, await this.avatarApplicationService.getByUserId(resume.userId));
  }

  saveCurrent(scope: { userId: string | undefined }, body: SaveMiniappResumeRequestDto): MiniappResumeDto {
    validateMiniappResumeInput(body);
    normalizeMiniappResumeExperienceInput(body);
    return toPublicResume(this.domainService.saveCurrentResume(scope, body), null);
  }

  async saveCurrentRuntime(scope: { userId: string | undefined }, body: SaveMiniappResumeRequestDto): Promise<MiniappResumeDto> {
    validateMiniappResumeInput(body);
    normalizeMiniappResumeExperienceInput(body);
    const resume = await this.domainService.saveCurrentResumeRuntime(scope, body);
    return toPublicResume(resume, await this.avatarApplicationService.getByUserId(resume.userId));
  }

  async listJobExpectations(scope: { userId: string | undefined }): Promise<MiniappJobExpectationsDto> {
    return { items: await this.jobExpectationService.list(scope) };
  }

  async getCurrentJobExpectation(scope: { userId: string | undefined }): Promise<MiniappCurrentJobExpectationProfileDto> {
    return toCurrentExpectationProfile(await this.jobExpectationService.getCurrent(scope));
  }

  async saveCurrentJobExpectationSegment(
    scope: { userId: string | undefined },
    body: SaveMiniappJobExpectationSegmentRequestDto,
  ): Promise<MiniappCurrentJobExpectationProfileDto> {
    const current = await this.jobExpectationService.getCurrent(scope);
    const title = body.expectedPosition === undefined ? current.title : requireText(body.expectedPosition, '期望职位必填');
    const cities = body.expectedCities === undefined ? current.cities : requireNonEmptyTextArray(body.expectedCities, '期望城市必填');
    const salaryExpectation = body.expectedSalary === undefined ? current.salaryExpectation : body.expectedSalary.trim();
    const industries = body.jobSeekingStatus === undefined ? current.industries : [body.jobSeekingStatus.trim()];
    const items = await this.jobExpectationService.update(scope, current.expectationId, {
      title,
      standardJobCode: current.standardJobCode,
      standardJobName: current.standardJobName,
      cities,
      salaryExpectation: body.salaryMode === 'negotiable' ? '面议' : salaryExpectation,
      industries,
    } as never);
    const updatedCurrent = items.find((item) => item.isCurrent);
    if (!updatedCurrent) {
      throw new BadRequestException('求职期望不存在');
    }
    return toCurrentExpectationProfile(updatedCurrent);
  }

  createJobExpectation(
    scope: { userId: string | undefined },
    body: SaveMiniappJobExpectationRequestDto,
  ): Promise<MiniappJobExpectationsDto> {
    return this.jobExpectationService.create(scope, body).then((items) => ({ items }));
  }

  updateJobExpectation(
    scope: { userId: string | undefined },
    expectationId: string,
    body: SaveMiniappJobExpectationRequestDto,
  ): Promise<MiniappJobExpectationsDto> {
    return this.jobExpectationService.update(scope, expectationId, body).then((items) => ({ items }));
  }

  deleteJobExpectation(scope: { userId: string | undefined }, expectationId: string): Promise<MiniappJobExpectationsDto> {
    return this.jobExpectationService.delete(scope, expectationId).then((items) => ({ items }));
  }

  setCurrentJobExpectation(scope: { userId: string | undefined }, expectationId: string): Promise<MiniappJobExpectationsDto> {
    return this.jobExpectationService.setCurrent(scope, expectationId).then((items) => ({ items }));
  }

  async getCurrentAddress(scope: { userId: string | undefined }): Promise<MiniappAddressReadDto> {
    return this.domainService.getCurrentAddress(scope);
  }

  async saveCurrentAddress(scope: { userId: string | undefined }, body: MiniappAddressDto): Promise<MiniappAddressDto> {
    try {
      const address = requireText(body.address, '详细地址必填');
      const current = await this.domainService.getCurrentAddress(scope);
      const resolved = current?.address === address
        ? current
        : this.coordinateResolver.isConfigured()
          ? await this.coordinateResolver.geocode(address)
          : fromExplicitCoordinate(address, body.longitude, body.latitude, body.coordinateSystem);
      return this.domainService.saveCurrentAddress(scope, {
        ...body,
        address,
        longitude: resolved.longitude,
        latitude: resolved.latitude,
        coordinateSystem: resolved.coordinateSystem,
      });
    } catch (error) {
      createLocationGeocodingHttpException(error);
    }
  }

  async getCurrentAddressProfile(scope: { userId: string | undefined }): Promise<MiniappAddressProfileReadDto> {
    return this.domainService.getCurrentAddress(scope);
  }

  async saveCurrentAddressProfile(
    scope: { userId: string | undefined },
    body: MiniappAddressProfileDto,
  ): Promise<MiniappAddressProfileDto> {
    try {
      const address = body.address?.trim() || [
        body.province?.trim(),
        body.city?.trim(),
        body.district?.trim(),
        body.detailAddress?.trim(),
      ].filter(Boolean).join('');
      if (!address) {
        throw new BadRequestException('详细地址必填');
      }
      const current = await this.domainService.getCurrentAddress(scope);
      const resolved = current?.address === address
        ? current
        : this.coordinateResolver.isConfigured()
          ? await this.coordinateResolver.geocode(address)
          : fromExplicitCoordinate(address, body.longitude, body.latitude, body.coordinateSystem);
      return this.domainService.saveCurrentAddress(scope, {
        province: body.province?.trim(),
        city: body.city?.trim(),
        district: body.district?.trim(),
        detailAddress: body.detailAddress?.trim(),
        address,
        longitude: resolved.longitude,
        latitude: resolved.latitude,
        coordinateSystem: resolved.coordinateSystem,
      });
    } catch (error) {
      createLocationGeocodingHttpException(error);
    }
  }

  prepareUploadAttachment(
    requestContext: RequestContext,
    body: PrepareMiniappResumeAttachmentRequestDto,
  ): PrepareMiniappResumeAttachmentUploadResultDto {
    const userId = this.miniappSessionService.fromRequestContext(requestContext).userId;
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
    requestContext: RequestContext,
    body: CreateMiniappResumeAttachmentRequestDto,
  ): Promise<MiniappResumeAttachmentUploadResultDto> {
    const userId = this.miniappSessionService.fromRequestContext(requestContext).userId;
    const fileName = normalizeAttachmentFileName(body.fileName);
    const fileType = normalizeAttachmentMimeType(body.fileType);
    const fileSize = normalizeAttachmentFileSize(body.fileSize);
    const fileId = requireAttachmentFileId(body.fileId);
    const uploadToken = requireAttachmentUploadToken(body.uploadToken);
    this.domainService.getCurrentResume({ userId });
    const uploadSession = this.materialAccessService.consumeUploadedDevMaterial({
      uploadToken,
      userId,
      fileId,
      fileName,
      mimeType: fileType,
      fileSize,
    });
    const upload = this.materialAccessService.createDevUploadResult({
      userId: uploadSession.userId,
      fileName: uploadSession.fileName,
      mimeType: uploadSession.mimeType,
      fileSize: uploadSession.fileSize,
    });
    let resume: ResumeRecord;
    try {
      resume = await this.domainService.saveCurrentResumeAttachment({ userId }, {
        fileName,
        fileType,
        fileSize,
        fileUrl: upload.fileUrl,
        uploadToken,
      });
    } catch (error) {
      this.materialAccessService.releaseConsumedDevMaterial(uploadToken);
      throw error;
    }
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
      downloadUrl: `/api/v1/materials/${encodeURIComponent(attachment.attachmentId)}/miniapp`,
    };
  }

  async listAttachments(requestContext: RequestContext): Promise<MiniappResumeAttachmentDto[]> {
    const userId = this.miniappSessionService.fromRequestContext(requestContext).userId;
    const rows = await this.prisma.resumeAttachment.findMany({ where: { userId, applicationId: null }, orderBy: { uploadedAt: 'desc' } });
    return rows.map((row) => ({ attachmentId: row.id, fileName: row.fileName, fileType: row.fileType, fileSize: row.fileSize, uploadedAt: row.uploadedAt.toISOString(), downloadUrl: `/api/v1/materials/${encodeURIComponent(row.id)}/miniapp` }));
  }

  async deleteAttachment(requestContext: RequestContext, attachmentId: string): Promise<void> {
    const userId = this.miniappSessionService.fromRequestContext(requestContext).userId;
    const attachment = await this.prisma.resumeAttachment.findFirst({
      where: { id: attachmentId, userId, applicationId: null },
      select: { id: true, uploadToken: true },
    });
    if (!attachment) throw new ForbiddenException({ success: false, error: { code: 'MINIAPP_RESUME_ATTACHMENT_SCOPE_DENIED', message: '无权操作当前附件' } });
    if (!attachment.uploadToken) {
      await this.prisma.$transaction([
        this.prisma.resumeAttachment.delete({ where: { id: attachment.id } }),
        this.prisma.file.deleteMany({ where: { id: attachment.id } }),
      ]);
      return;
    }
    this.materialAccessService.stageDevUploadDeletion(attachment.uploadToken);
    try {
      await this.prisma.$transaction([
        this.prisma.resumeAttachment.delete({ where: { id: attachment.id } }),
        this.prisma.file.deleteMany({ where: { id: attachment.id } }),
      ]);
    } catch (error) {
      this.materialAccessService.rollbackDevUploadDeletion(attachment.uploadToken);
      throw error;
    }
    this.materialAccessService.finalizeDevUploadDeletion(attachment.uploadToken);
  }
}

function requireUserId(userId: string | undefined): string {
  const normalized = userId?.trim();
  if (!normalized) throw new BadRequestException('用户登录状态必填');
  return normalized;
}

function fromExplicitCoordinate(
  address: string,
  longitude: number | undefined,
  latitude: number | undefined,
  coordinateSystem: string | undefined,
) {
  if (typeof longitude !== 'number' || Number.isNaN(longitude)) {
    throw new BadRequestException('当前位置经度无效');
  }
  if (typeof latitude !== 'number' || Number.isNaN(latitude)) {
    throw new BadRequestException('当前位置纬度无效');
  }
  return {
    address,
    longitude,
    latitude,
    coordinateSystem: normalizeCoordinateSystem(coordinateSystem as never),
  };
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

function requireAttachmentUploadToken(uploadToken: string): string {
  const normalized = uploadToken?.trim();
  if (!normalized) throw new BadRequestException('简历附件上传凭证必填');
  return normalized;
}

function requireAttachmentFileId(fileId: string): string {
  const normalized = fileId?.trim();
  if (!normalized) throw new BadRequestException('简历附件文件标识必填');
  return normalized;
}

function toCurrentExpectationProfile(item: import('@nuanyi/shared-kernel').MiniappJobExpectationDto) {
  const salaryExpectation = item.salaryExpectation;
  return {
    expectationId: item.expectationId,
    expectedPosition: item.title,
    standardJobCode: item.standardJobCode,
    standardJobName: item.standardJobName,
    expectedCities: item.cities,
    expectedSalary: salaryExpectation === '面议' ? undefined : salaryExpectation,
    salaryMode: salaryExpectation === '面议' ? 'negotiable' : salaryExpectation ? 'range' : undefined,
    jobSeekingStatus: item.industries?.[0],
  } satisfies MiniappCurrentJobExpectationProfileDto;
}

function requireText(value: string | undefined, message: string) {
  const normalized = value?.trim();
  if (!normalized) {
    throw new BadRequestException(message);
  }
  return normalized;
}

function requireNonEmptyTextArray(values: string[] | undefined, message: string) {
  const normalized = values?.map((item) => item.trim()).filter(Boolean) ?? [];
  if (normalized.length === 0) {
    throw new BadRequestException(message);
  }
  return normalized;
}
