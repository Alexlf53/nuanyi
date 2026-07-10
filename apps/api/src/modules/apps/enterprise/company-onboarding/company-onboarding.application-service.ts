import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import {
  AccessibilityTag,
  CompanyOnboardingAuditTask,
  CompanyIndustry,
  CompanyNature,
  SubmitCompanyOnboardingInput
} from '../../../domain/company-onboarding/company-onboarding.contracts';
import { CompanyOnboardingDomainService } from '../../../domain/company-onboarding/company-onboarding.domain-service';
import { EnterpriseSessionService } from '../../../foundation/auth/enterprise-session.service';
import { AppConfigService } from '../../../foundation/config/config.service';
import { MaterialAccessService } from '../../../foundation/files/material-access.service';
import { AUDIT_LOG_WRITER, AuditLogWriterPort } from '../../../foundation/audit-log/audit-log-writer';
import {
  EnterpriseCompanyOnboardingDto,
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
  ) {}

  async submit(
    sessionHeaders: { companyId?: string; accountId?: string },
    input: SubmitCompanyOnboardingRequestDto
  ): Promise<EnterpriseCompanyOnboardingDto> {
    try {
      const session = this.enterpriseSessionService.resolve(sessionHeaders);
      this.enterpriseSessionService.assertCompanyScope(session, input.companyId);

      const saved = await this.domainService.submit(this.toDomainInput(session.companyId, session.accountId ?? '', input), {
          enableThirdPartyVerification: this.configService.enableCompanyOnboardingThirdPartyVerification,
          enablePlatformAudit: this.configService.enableCompanyOnboardingPlatformAudit
        });
      await this.auditLogWriter.write({
        category: 'leadWriteActions',
        actorKind: 'enterprise',
        resourceKind: 'application',
        action: 'update',
        outcome: 'accepted',
        correlationId: `${session.companyId}:company-profile`,
      });
      return this.toDto(saved);
    } catch (error) {
      mapCompanyOnboardingDomainError(error);
    }
  }

  getCurrent(sessionHeaders: { companyId?: string; accountId?: string }): EnterpriseCompanyOnboardingDto {
    try {
      const session = this.enterpriseSessionService.resolve(sessionHeaders);

      return this.toDto(this.domainService.getLatestOrThrow(session.companyId));
    } catch (error) {
      mapCompanyOnboardingDomainError(error);
    }
  }

  getCompanyProfile(sessionHeaders: { companyId?: string; accountId?: string }): EnterpriseCompanyOnboardingDto {
    return this.getCurrent(sessionHeaders);
  }

  async saveCompanyProfile(
    sessionHeaders: { companyId?: string; accountId?: string },
    input: SaveEnterpriseCompanyProfileRequestDto,
  ): Promise<EnterpriseCompanyOnboardingDto> {
    const session = this.enterpriseSessionService.resolve(sessionHeaders);
    const latest = this.domainService.getLatestByCompanyId(session.companyId);
    const merged = this.mergeCompanyProfileInput(session.companyId, latest, input);
    return this.submit(sessionHeaders, merged);
  }

  prepareLogoUpload(
    sessionHeaders: { companyId?: string; accountId?: string },
    input: PrepareEnterpriseCompanyFileUploadRequestDto,
  ): PrepareEnterpriseCompanyFileUploadResultDto {
    return this.prepareCompanyFileUpload(sessionHeaders, input, 'company_logo');
  }

  prepareLicenseUpload(
    sessionHeaders: { companyId?: string; accountId?: string },
    input: PrepareEnterpriseCompanyFileUploadRequestDto,
  ): PrepareEnterpriseCompanyFileUploadResultDto {
    return this.prepareCompanyFileUpload(sessionHeaders, input, 'business_license');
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
      industry: input.industry as CompanyIndustry,
      accessibilityTags: (input.accessibilityTags ?? []) as AccessibilityTag[]
    };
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
      companyShortName: input.companyShortName ?? company?.companyShortName ?? companyId,
      unifiedSocialCreditCode: input.unifiedSocialCreditCode ?? company?.unifiedSocialCreditCode ?? '',
      legalPersonName: input.legalPersonName ?? company?.legalPersonName ?? '',
      companyNature: input.companyNature ?? company?.companyNature ?? '',
      industry: input.industry ?? company?.industry ?? '',
      registeredAddress: input.registeredAddress ?? company?.registeredAddress ?? '',
      accessibilityTags: input.accessibilityTags ?? company?.accessibilityTags ?? [],
      recruitmentContactName: input.recruitmentContactName ?? company?.recruitmentContactName ?? '',
      recruitmentContactMobile: input.recruitmentContactMobile ?? company?.recruitmentContactMobile ?? '',
      landlinePhone: input.landlinePhone ?? company?.landlinePhone ?? undefined,
      wechatId: input.wechatId ?? company?.wechatId ?? undefined,
      contactEmail: input.contactEmail ?? company?.contactEmail ?? undefined,
      logoFile: input.logoFile ?? company?.logoFile ?? undefined,
      businessLicenseFile: input.businessLicenseFile ?? company?.businessLicenseFile ?? requireBusinessLicenseFile(),
    };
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
        industry: task.company.industry,
        registeredAddress: task.company.registeredAddress,
        accessibilityTags: task.company.accessibilityTags,
        recruitmentContactName: task.company.recruitmentContactName,
        recruitmentContactMobile: task.company.recruitmentContactMobile,
        landlinePhone: task.company.landlinePhone,
        wechatId: task.company.wechatId,
        contactEmail: task.company.contactEmail,
        logoFile: task.company.logoFile,
        businessLicenseFile: task.company.businessLicenseFile
      }
    };
  }

  private prepareCompanyFileUpload(
    sessionHeaders: { companyId?: string; accountId?: string },
    input: PrepareEnterpriseCompanyFileUploadRequestDto,
    purpose: 'company_logo' | 'business_license',
  ): PrepareEnterpriseCompanyFileUploadResultDto {
    const session = this.enterpriseSessionService.resolve(sessionHeaders);
    const fileName = normalizeEnterpriseCompanyFileName(input.fileName);
    const mimeType = normalizeEnterpriseCompanyFileMimeType(input.mimeType, purpose);
    const fileSize = normalizeEnterpriseCompanyFileSize(input.fileSize);
    return {
      ...this.materialAccessService.createDevUploadPreparation({
        userId: session.companyId,
        fileName,
        mimeType,
        fileSize,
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
    throw new Error('企业文件名无效');
  }
  return normalized;
}

function normalizeEnterpriseCompanyFileMimeType(
  mimeType: string | undefined,
  purpose: 'company_logo' | 'business_license',
): string {
  const normalized = mimeType?.trim() ?? '';
  const allowed = purpose === 'company_logo'
    ? ['image/png', 'image/jpeg']
    : ['application/pdf', 'image/png', 'image/jpeg'];
  if (!allowed.includes(normalized)) {
    throw new Error(purpose === 'company_logo' ? '企业 logo 格式无效' : '企业营业执照格式无效');
  }
  return normalized;
}

function normalizeEnterpriseCompanyFileSize(fileSize: number | undefined): number {
  if (!Number.isFinite(fileSize) || !fileSize || fileSize <= 0 || fileSize > 10 * 1024 * 1024) {
    throw new Error('企业文件大小无效');
  }
  return Math.floor(fileSize);
}

function requireBusinessLicenseFile(): never {
  throw new BadRequestException('营业执照文件必填');
}
