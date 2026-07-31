import { Inject, Injectable, Optional } from '@nestjs/common';
import { BadRequestException } from '@nestjs/common';
import { enterpriseCompanyCertificationFileUploadMeta } from '@nuanyi/shared-kernel';
import {
  AccessibilityTag,
  CompanyOnboardingAuditTask,
  CompanyIndustry,
  CompanyNature,
  CompanySize,
  FileAssetDto,
  SubmitCompanyOnboardingInput
} from '../../../domain/company-onboarding/company-onboarding.contracts';
import { CompanyOnboardingDomainService } from '../../../domain/company-onboarding/company-onboarding.domain-service';
import {
  COMPANY_ONBOARDING_PRISMA_REPOSITORY,
  CompanyOnboardingPrismaRepository,
} from '../../../domain/company-onboarding/company-onboarding.prisma-repository';
import { CompanyOnboardingDomainError, CompanyOnboardingErrorCode } from '../../../domain/company-onboarding/company-onboarding.errors';
import { EnterpriseSessionService } from '../../../foundation/auth/enterprise-session.service';
import { RequestContext } from '../../../foundation/auth/request-context';
import { AppConfigService } from '../../../foundation/config/config.service';
import { PrismaService } from '../../../foundation/database/prisma.service';
import { MaterialAccessService } from '../../../foundation/files/material-access.service';
import { AUDIT_LOG_WRITER, AuditLogWriterPort } from '../../../foundation/audit-log/audit-log-writer';
import {
  EnterpriseCompanyOnboardingDto,
  EnterpriseCompanyProfileDto,
  PrepareEnterpriseCompanyFileUploadRequestDto,
  PrepareEnterpriseCompanyFileUploadResultDto,
  SaveEnterpriseCompanyProfileRequestDto,
  SubmitCompanyOnboardingRequestDto
} from './company-onboarding.dto';
import { mapCompanyOnboardingDomainError } from '../../company-onboarding-error.mapper';

@Injectable()
export class EnterpriseCompanyOnboardingApplicationService {
  constructor(
    @Inject(CompanyOnboardingDomainService)
    private readonly domainService: CompanyOnboardingDomainService,
    @Inject(EnterpriseSessionService)
    private readonly enterpriseSessionService: EnterpriseSessionService,
    @Inject(AppConfigService)
    private readonly configService: AppConfigService,
    @Inject(MaterialAccessService)
    private readonly materialAccessService: MaterialAccessService,
    @Inject(AUDIT_LOG_WRITER)
    private readonly auditLogWriter: AuditLogWriterPort,
    @Optional()
    @Inject(COMPANY_ONBOARDING_PRISMA_REPOSITORY)
    private readonly prismaRepository: CompanyOnboardingPrismaRepository | null = null,
    @Inject(PrismaService)
    private readonly prisma: PrismaService,
  ) {}

  async submit(
    requestContext: RequestContext,
    input: SubmitCompanyOnboardingRequestDto
  ): Promise<EnterpriseCompanyOnboardingDto> {
    try {
      const session = this.enterpriseSessionService.fromRequestContext(requestContext);
      this.enterpriseSessionService.assertCompanyScope(session, input.companyId);

      const normalized = await this.resolveUploadedFiles(session.companyId, input, true);
      const saved = await this.domainService.submit(this.toDomainInput(
        session.companyId,
        await this.resolveAdminMobile(session.accountId),
        normalized,
      ), {
          enableThirdPartyVerification: this.configService.enableCompanyOnboardingThirdPartyVerification,
          enablePlatformAudit: this.configService.enableCompanyOnboardingPlatformAudit
        });
      const profile = this.toDto(await this.readSavedTask(session.companyId, saved));
      await this.syncCompanyCertifiedName(session.companyId, profile.company.companyName);
      await this.auditLogWriter.write({
        category: 'leadWriteActions',
        actorKind: 'enterprise',
        resourceKind: 'application',
        action: 'update',
        outcome: 'accepted',
        correlationId: `${session.companyId}:company-profile`,
      });
      return profile;
    } catch (error) {
      mapCompanyOnboardingDomainError(error);
    }
  }

  async getCurrent(requestContext: RequestContext): Promise<EnterpriseCompanyOnboardingDto> {
    try {
      const session = this.enterpriseSessionService.fromRequestContext(requestContext);
      const task = this.prismaRepository
        ? await this.prismaRepository.findLatestByCompanyIdWithFiles(session.companyId)
        : this.domainService.getLatestByCompanyId(session.companyId);
      if (!task) {
        throw new CompanyOnboardingDomainError(
          CompanyOnboardingErrorCode.AuditTaskNotFound,
          'Company onboarding submission not found',
        );
      }
      return this.toDto(task);
    } catch (error) {
      mapCompanyOnboardingDomainError(error);
    }
  }

  async getCompanyProfile(requestContext: RequestContext): Promise<EnterpriseCompanyProfileDto | null> {
    const session = this.enterpriseSessionService.fromRequestContext(requestContext);
    const task = this.prismaRepository
      ? await this.prismaRepository.findLatestByCompanyIdWithFiles(session.companyId)
      : this.domainService.getLatestByCompanyId(session.companyId);

    if (task) {
      return this.toDto(task);
    }

    return this.getMarketingRegistrationProfile(session.accountId, session.companyId);
  }

  async saveCompanyProfile(
    requestContext: RequestContext,
    input: SaveEnterpriseCompanyProfileRequestDto,
  ): Promise<EnterpriseCompanyOnboardingDto> {
    try {
      const session = this.enterpriseSessionService.fromRequestContext(requestContext);
      const latest = this.prismaRepository
        ? await this.prismaRepository.findLatestByCompanyIdWithFiles(session.companyId)
        : this.domainService.getLatestByCompanyId(session.companyId);
      this.assertProfileFilePatches(input);
      const merged = this.mergeCompanyProfileInput(session.companyId, latest, input);
      const normalized = await this.resolveUploadedFiles(session.companyId, merged, false);
      const saved = await this.domainService.saveProfile(
        this.toDomainInput(session.companyId, await this.resolveAdminMobile(session.accountId), normalized),
        {
          enableThirdPartyVerification: this.configService.enableCompanyOnboardingThirdPartyVerification,
          enablePlatformAudit: this.configService.enableCompanyOnboardingPlatformAudit,
        },
      );
      const profile = this.toDto(await this.readSavedTask(session.companyId, saved));
      await this.syncCompanyCertifiedName(session.companyId, profile.company.companyName);
      await this.writeProfileAudit(session.companyId);
      return profile;
    } catch (error) {
      mapCompanyOnboardingDomainError(error);
    }
  }

  async prepareLogoUpload(
    requestContext: RequestContext,
    input: PrepareEnterpriseCompanyFileUploadRequestDto,
  ): Promise<PrepareEnterpriseCompanyFileUploadResultDto> {
    return this.prepareCompanyFileUpload(requestContext, input, 'company_logo');
  }

  async prepareLicenseUpload(
    requestContext: RequestContext,
    input: PrepareEnterpriseCompanyFileUploadRequestDto,
  ): Promise<PrepareEnterpriseCompanyFileUploadResultDto> {
    return this.prepareCompanyFileUpload(requestContext, input, 'business_license');
  }

  private toDomainInput(
    companyId: string,
    adminMobile: string,
    input: SubmitCompanyOnboardingRequestDto
  ): SubmitCompanyOnboardingInput {
    return {
      ...input,
      companyId,
      adminMobile,
      companyNature: input.companyNature as CompanyNature,
      companySize: input.companySize as CompanySize | undefined,
      industry: input.industry as CompanyIndustry,
      accessibilityTags: (input.accessibilityTags ?? []) as AccessibilityTag[]
    };
  }

  private async resolveAdminMobile(accountId: string | null): Promise<string> {
    if (!this.prismaRepository || !accountId) {
      return accountId ?? '';
    }

    const account = await this.prisma.authAccount.findUniqueOrThrow({
      where: { id: accountId },
      select: { phone: true },
    });
    return account.phone;
  }

  private async readSavedTask(
    companyId: string,
    fallback: CompanyOnboardingAuditTask,
  ): Promise<CompanyOnboardingAuditTask> {
    if (!this.prismaRepository) {
      return fallback;
    }
    return (await this.prismaRepository.findLatestByCompanyIdWithFiles(companyId)) ?? fallback;
  }

  private mergeCompanyProfileInput(
    companyId: string,
    latest: CompanyOnboardingAuditTask | null,
    input: SaveEnterpriseCompanyProfileRequestDto,
  ): SubmitCompanyOnboardingRequestDto {
    const company = latest?.company;
    return {
      companyId,
      companyName: input.companyName ?? company?.companyName ?? companyId,
      companyShortName: input.companyShortName === undefined ? company?.companyShortName ?? null : input.companyShortName,
      unifiedSocialCreditCode: input.unifiedSocialCreditCode ?? company?.unifiedSocialCreditCode ?? '',
      legalPersonName: input.legalPersonName ?? company?.legalPersonName ?? '',
      companyNature: input.companyNature ?? company?.companyNature ?? '',
      companySize: input.companySize ?? company?.companySize ?? undefined,
      industry: input.industry ?? company?.industry ?? '',
      registeredAddress: input.registeredAddress ?? company?.registeredAddress ?? '',
      accessibilityTags: input.accessibilityTags ?? company?.accessibilityTags ?? [],
      recruitmentContactName: input.recruitmentContactName ?? company?.recruitmentContactName ?? '',
      recruitmentContactMobile: input.recruitmentContactMobile ?? company?.recruitmentContactMobile ?? '',
      landlinePhone: input.landlinePhone ?? company?.landlinePhone ?? undefined,
      wechatId: input.wechatId ?? company?.wechatId ?? undefined,
      contactEmail: input.contactEmail ?? company?.contactEmail ?? undefined,
      companyBenefits: input.companyBenefits ?? company?.companyBenefits ?? [],
      companyIntroduction: input.companyIntroduction ?? company?.companyIntroduction ?? undefined,
      mainBusiness: input.mainBusiness ?? company?.mainBusiness ?? undefined,
      talentDevelopment: input.talentDevelopment ?? company?.talentDevelopment ?? undefined,
      logoFile: input.logoFile ?? company?.logoFile ?? null,
      businessLicenseFile: input.businessLicenseFile ?? company?.businessLicenseFile ?? null,
      logoFilePatch: input.logoFilePatch,
      businessLicenseFilePatch: input.businessLicenseFilePatch,
    };
  }

  private async resolveUploadedFiles(
    companyId: string,
    input: SubmitCompanyOnboardingRequestDto,
    requireUploadedFiles: boolean,
  ): Promise<SubmitCompanyOnboardingRequestDto> {
    return {
      ...input,
      logoFile: await this.resolveUploadedFile(companyId, input.logoFilePatch, input.logoFile, requireUploadedFiles),
      businessLicenseFile: await this.resolveUploadedFile(companyId, input.businessLicenseFilePatch, input.businessLicenseFile, requireUploadedFiles),
    };
  }

  private assertProfileFilePatches(input: SaveEnterpriseCompanyProfileRequestDto): void {
    if (input.logoFile !== undefined && !input.logoFilePatch) {
      throw new BadRequestException('企业认证文件必须使用已上传的文件引用');
    }
    if (input.businessLicenseFile !== undefined && !input.businessLicenseFilePatch) {
      throw new BadRequestException('企业认证文件必须使用已上传的文件引用');
    }
  }

  private async resolveUploadedFile(
    companyId: string,
    patch: SaveEnterpriseCompanyProfileRequestDto['logoFilePatch'],
    directFile: FileAssetDto | null | undefined,
    requireUploadedFile: boolean,
  ): Promise<FileAssetDto | null> {
    if (!patch) {
      if (requireUploadedFile && directFile) throw new BadRequestException('企业认证文件必须使用已上传的文件引用');
      return directFile ?? null;
    }
    if (patch.action === 'clear') return null;
    const file = patch.file;
    if (!file.mimeType || !file.fileSize) throw new BadRequestException('企业认证文件引用无效');
    const uploaded = await this.materialAccessService.requireUploadedDevMaterial({
      uploadToken: patch.uploadToken,
      userId: companyId,
      fileId: file.fileId,
      fileName: file.fileName,
      mimeType: file.mimeType,
      fileSize: file.fileSize,
    });
    return {
      fileId: file.fileId,
      fileName: file.fileName,
      fileUrl: this.materialAccessService.createDevUploadResult(uploaded).fileUrl,
      mimeType: file.mimeType,
      fileSize: file.fileSize,
    };
  }

  private async writeProfileAudit(companyId: string): Promise<void> {
    await this.auditLogWriter.write({
      category: 'leadWriteActions',
      actorKind: 'enterprise',
      resourceKind: 'application',
      action: 'update',
      outcome: 'accepted',
      correlationId: `${companyId}:company-profile`,
    });
  }

  private async syncCompanyCertifiedName(companyId: string, companyName: string): Promise<void> {
    if (this.prismaRepository) {
      await this.prisma.authAccount.updateMany({
        where: { surface: 'enterprise', companyId },
        data: { certifiedCompanyName: companyName },
      });
    }
  }

  private toDto(task: CompanyOnboardingAuditTask): EnterpriseCompanyOnboardingDto {
    return {
      auditTaskId: task.auditTaskId,
      auditType: task.auditType,
      authStatus: task.authStatus,
      rejectReason: task.rejectReason,
      submittedAt: task.submittedAt,
      reviewedAt: task.reviewedAt,
      company: {
        companyId: task.company.companyId,
        adminMobile: task.company.adminMobile,
        companyName: task.company.companyName,
        companyShortName: task.company.companyShortName,
        unifiedSocialCreditCode: task.company.unifiedSocialCreditCode,
        legalPersonName: task.company.legalPersonName,
        companyNature: task.company.companyNature,
        companySize: task.company.companySize,
        industry: task.company.industry,
        registeredAddress: task.company.registeredAddress,
        accessibilityTags: task.company.accessibilityTags,
        recruitmentContactName: task.company.recruitmentContactName,
        recruitmentContactMobile: task.company.recruitmentContactMobile,
        landlinePhone: task.company.landlinePhone,
        wechatId: task.company.wechatId,
        contactEmail: task.company.contactEmail,
        companyBenefits: task.company.companyBenefits,
        companyIntroduction: task.company.companyIntroduction,
        mainBusiness: task.company.mainBusiness,
        talentDevelopment: task.company.talentDevelopment,
        logoFile: task.company.logoFile,
        businessLicenseFile: task.company.businessLicenseFile
      }
    };
  }

  private async getMarketingRegistrationProfile(
    accountId: string | null,
    companyId: string,
  ): Promise<EnterpriseCompanyProfileDto | null> {
    if (!accountId) {
      return null;
    }

    const account = await this.prisma.authAccount.findUnique({
      where: { id: accountId },
      select: { phone: true, displayName: true },
    });
    if (!account) {
      return null;
    }

    const lead = await this.prisma.marketingContactLead.findFirst({
      where: { identity: 'enterprise', phone: account.phone },
      orderBy: { createdAt: 'desc' },
      select: { companyName: true, contactName: true },
    });
    if (!lead?.companyName) {
      return null;
    }

    const contactName = lead.contactName ?? account.displayName ?? '';
    return {
      authStatus: 'submitted',
      company: {
        companyId,
        adminMobile: account.phone,
        companyName: lead.companyName,
        companyShortName: null,
        unifiedSocialCreditCode: '',
        legalPersonName: '',
        companyNature: '',
        industry: '',
        registeredAddress: '',
        accessibilityTags: [],
        recruitmentContactName: contactName,
        recruitmentContactMobile: account.phone,
        landlinePhone: null,
        wechatId: null,
        contactEmail: null,
        companyBenefits: [],
        companyIntroduction: null,
        mainBusiness: null,
        talentDevelopment: null,
        logoFile: null,
        businessLicenseFile: null,
      },
    };
  }

  private async prepareCompanyFileUpload(
    requestContext: RequestContext,
    input: PrepareEnterpriseCompanyFileUploadRequestDto,
    purpose: 'company_logo' | 'business_license',
  ): Promise<PrepareEnterpriseCompanyFileUploadResultDto> {
    const session = this.enterpriseSessionService.fromRequestContext(requestContext);
    const fileName = normalizeEnterpriseCompanyFileName(input.fileName);
    const mimeType = normalizeEnterpriseCompanyFileMimeType(input.mimeType, purpose);
    const fileSize = normalizeEnterpriseCompanyFileSize(input.fileSize);
    return {
      ...await this.materialAccessService.createDevUploadPreparation({
        userId: session.companyId,
        fileName,
        mimeType,
        fileSize,
        allowedMimeTypes: [...enterpriseCompanyCertificationFileUploadMeta.allowedMimeTypes],
        maxFileSizeBytes: enterpriseCompanyCertificationFileUploadMeta.maxFileSizeBytes,
      }),
      note: purpose === 'company_logo'
        ? '开发态企业 logo 上传准备口仅用于当前前端接线。'
        : '开发态企业营业执照上传准备口仅用于当前前端接线。',
    };
  }
}

function normalizeEnterpriseCompanyFileName(fileName: string | undefined): string {
  const normalized = fileName?.trim() ?? '';
  if (!normalized || normalized.includes('/') || normalized.includes('\\')) {
    throw new BadRequestException({ success: false, error: { code: 'ENTERPRISE_COMPANY_CERTIFICATION_FILE_INVALID_NAME', message: '企业认证文件名无效' } });
  }
  return normalized;
}

function normalizeEnterpriseCompanyFileMimeType(
  mimeType: string | undefined,
  purpose: 'company_logo' | 'business_license',
): string {
  const normalized = mimeType?.trim() ?? '';
  if (!enterpriseCompanyCertificationFileUploadMeta.allowedMimeTypes.includes(normalized)) {
    throw new BadRequestException({ success: false, error: { code: 'ENTERPRISE_COMPANY_CERTIFICATION_FILE_UNSUPPORTED_TYPE', message: purpose === 'company_logo' ? '企业 Logo 仅支持 JPG、PNG、WEBP 格式' : '企业营业执照仅支持 JPG、PNG、WEBP 格式' } });
  }
  return normalized;
}

function normalizeEnterpriseCompanyFileSize(fileSize: number | undefined): number {
  if (!Number.isFinite(fileSize) || !fileSize || fileSize <= 0) {
    throw new BadRequestException({ success: false, error: { code: 'ENTERPRISE_COMPANY_CERTIFICATION_FILE_INVALID_SIZE', message: '企业认证文件大小无效' } });
  }
  if (fileSize > enterpriseCompanyCertificationFileUploadMeta.maxFileSizeBytes) {
    throw new BadRequestException({ success: false, error: { code: 'ENTERPRISE_COMPANY_CERTIFICATION_FILE_TOO_LARGE', message: '企业认证文件不能超过 10MB' } });
  }
  return Math.floor(fileSize);
}
