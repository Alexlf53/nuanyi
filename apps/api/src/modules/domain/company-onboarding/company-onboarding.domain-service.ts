import { Inject, Injectable } from '@nestjs/common';
import {
  ApplyThirdPartyCompanyOnboardingResultInput,
  CompanyOnboardingAuditConfig,
  CompanyOnboardingAdminListQuery,
  CompanyOnboardingAdminListResult,
  CompanyOnboardingAuditTask,
  CompanyOnboardingAuditType,
  CompanyOnboardingAuthStatus,
  CompanyOnboardingAuditLogsResult,
  CompanyOnboardingLogOperations,
  accessibilityTagOptions,
  companyIndustryOptions,
  companyNatureOptions,
  companySizeOptions,
  defaultCompanyOnboardingAuditConfig,
  ReviewCompanyOnboardingInput,
  SubmitCompanyOnboardingInput
} from './company-onboarding.contracts';
import { CompanyOnboardingDomainError, CompanyOnboardingErrorCode } from './company-onboarding.errors';
import { CompanyOnboardingRepository } from './company-onboarding.repository';

@Injectable()
export class CompanyOnboardingDomainService {
  constructor(
    @Inject(CompanyOnboardingRepository)
    private readonly repository: CompanyOnboardingRepository
  ) {}

  async submit(
    input: SubmitCompanyOnboardingInput,
    config: CompanyOnboardingAuditConfig = defaultCompanyOnboardingAuditConfig
  ): Promise<CompanyOnboardingAuditTask> {
    return this.persistSubmission(input, config, true, true);
  }

  async saveProfile(
    input: SubmitCompanyOnboardingInput,
    config: CompanyOnboardingAuditConfig = defaultCompanyOnboardingAuditConfig,
  ): Promise<CompanyOnboardingAuditTask> {
    return this.persistSubmission(input, config, true, false);
  }

  private async persistSubmission(
    input: SubmitCompanyOnboardingInput,
    config: CompanyOnboardingAuditConfig,
    requireBusinessLicense: boolean,
    requireCompanySize: boolean,
  ): Promise<CompanyOnboardingAuditTask> {
    this.validateSubmission(input, requireBusinessLicense, requireCompanySize);

    const now = new Date().toISOString();
    const uniqueKey = this.buildUniqueKey(input.adminMobile, input.unifiedSocialCreditCode, input.companyName);
    const initialStatus = this.resolveInitialStatus(config);

    return this.repository.savePending({
      auditType: CompanyOnboardingAuditType,
      authStatus: initialStatus,
      status: initialStatus,
      rejectReason: null,
      submittedAt: now,
      reviewedAt: initialStatus === 'approved' ? now : null,
      latestUpdatedAt: now,
      uniqueKey,
      reviewerId: null,
      company: {
        companyId: input.companyId.trim(),
        adminMobile: input.adminMobile.trim(),
        companyName: input.companyName.trim(),
        companyShortName: input.companyShortName?.trim() || null,
        unifiedSocialCreditCode: input.unifiedSocialCreditCode.trim(),
        legalPersonName: input.legalPersonName.trim(),
        companyNature: input.companyNature,
        companySize: input.companySize,
        industry: input.industry,
        registeredAddress: input.registeredAddress.trim(),
        accessibilityTags: input.accessibilityTags ?? [],
        recruitmentContactName: input.recruitmentContactName.trim(),
        recruitmentContactMobile: input.recruitmentContactMobile.trim(),
        landlinePhone: input.landlinePhone?.trim() || null,
        wechatId: input.wechatId?.trim() || null,
        contactEmail: input.contactEmail?.trim() || null,
        companyBenefits: input.companyBenefits ?? [],
        companyIntroduction: input.companyIntroduction?.trim() || null,
        mainBusiness: input.mainBusiness?.trim() || null,
        talentDevelopment: input.talentDevelopment?.trim() || null,
        logoFile: input.logoFile ?? null,
        businessLicenseFile: input.businessLicenseFile
      }
    });
  }

  getLatestOrThrow(companyId: string): CompanyOnboardingAuditTask {
    const task = this.getLatestByCompanyId(companyId);

    if (!task) {
      throw new CompanyOnboardingDomainError(
        CompanyOnboardingErrorCode.AuditTaskNotFound,
        'Company onboarding submission not found'
      );
    }

    return task;
  }

  async countByStatus(status: CompanyOnboardingAuthStatus): Promise<number> {
    const runtime = this.repository as CompanyOnboardingRepository & { countByStatusRuntime?: (value: CompanyOnboardingAuthStatus) => Promise<number> };
    return runtime.countByStatusRuntime ? runtime.countByStatusRuntime(status) : this.repository.countByStatus(status);
  }

  getLatestByCompanyId(companyId: string): CompanyOnboardingAuditTask | null {
    return this.repository.findLatestByCompanyId(companyId);
  }

  getLatest(): CompanyOnboardingAuditTask | null {
    return this.repository.findLatestForDemoOnly();
  }

  list(status?: string): CompanyOnboardingAuditTask[] {
    return this.repository.listByStatus(this.isCompanyOnboardingAuthStatus(status) ? status : undefined);
  }

  listForAdmin(query: CompanyOnboardingAdminListQuery): Promise<CompanyOnboardingAdminListResult> {
    return this.repository.listForAdmin(query);
  }

  getById(auditTaskId: string): CompanyOnboardingAuditTask {
    const task = this.repository.findById(auditTaskId);

    if (!task) {
      throw new CompanyOnboardingDomainError(
        CompanyOnboardingErrorCode.AuditTaskNotFound,
        'Company onboarding audit task not found'
      );
    }

    return task;
  }

  async getByIdRuntime(auditTaskId: string): Promise<CompanyOnboardingAuditTask> {
    const task = await this.repository.findByIdRuntime(auditTaskId);
    if (!task) {
      throw new CompanyOnboardingDomainError(
        CompanyOnboardingErrorCode.AuditTaskNotFound,
        'Company onboarding audit task not found',
      );
    }
    return task;
  }

  async review(input: ReviewCompanyOnboardingInput): Promise<CompanyOnboardingAuditTask> {
    const result = input.result as string;

    if (result !== 'approved' && result !== 'rejected') {
      throw new CompanyOnboardingDomainError(
        CompanyOnboardingErrorCode.InvalidReviewResult,
        'review result must be approved or rejected'
      );
    }

    const rejectReason = input.rejectReason?.trim();

    if (result === 'rejected' && !rejectReason) {
      throw new CompanyOnboardingDomainError(
        CompanyOnboardingErrorCode.RejectReasonRequired,
        'rejectReason is required when result is rejected'
      );
    }

    if (result === 'rejected' && rejectReason && rejectReason.length > 100) {
      throw new CompanyOnboardingDomainError(
        CompanyOnboardingErrorCode.RejectReasonRequired,
        'rejectReason must be 1-100 characters'
      );
    }

    const task = this.getById(input.auditTaskId);
    const latestTask = this.repository.findLatestByUniqueKey(task.uniqueKey);

    if (!latestTask || latestTask.auditTaskId !== task.auditTaskId) {
      throw new CompanyOnboardingDomainError(
        CompanyOnboardingErrorCode.StaleAuditTask,
        'Company onboarding audit task is not the current latest task'
      );
    }

    if (task.status === 'third_party_pending' || task.status === 'third_party_failed') {
      throw new CompanyOnboardingDomainError(
        CompanyOnboardingErrorCode.TerminalAuditTask,
        'Company onboarding audit task is waiting for third-party verification'
      );
    }

    if (task.status === 'approved' || (task.status === 'rejected' && result !== 'approved')) {
      throw new CompanyOnboardingDomainError(
        CompanyOnboardingErrorCode.TerminalAuditTask,
        'Company onboarding audit task is already terminal'
      );
    }

    const nextStatus: CompanyOnboardingAuthStatus = result === 'approved' ? 'approved' : 'rejected';
    const reviewedAt = new Date().toISOString();
    const reviewedTask = {
      ...task,
      authStatus: nextStatus,
      status: nextStatus,
      rejectReason: result === 'rejected' ? rejectReason ?? null : null,
      reviewedAt,
      latestUpdatedAt: reviewedAt,
      reviewerId: input.reviewerId ?? null
    };

    this.repository.appendAuditHistory({
      auditTaskId: task.auditTaskId,
      uniqueKey: task.uniqueKey,
      operation: nextStatus === 'approved' ? CompanyOnboardingLogOperations.Approve : CompanyOnboardingLogOperations.Reject,
      fromStatus: task.status,
      toStatus: nextStatus,
      operatorId: input.reviewerId ?? null,
      reason: reviewedTask.rejectReason,
      createdAt: reviewedAt
    });
    this.repository.appendOperationLog({
      auditTaskId: task.auditTaskId,
      action: 'review',
      operatorId: input.reviewerId ?? null,
      createdAt: reviewedAt
    });

    return this.repository.saveReview(reviewedTask);
  }

  async reviewRuntime(input: ReviewCompanyOnboardingInput): Promise<CompanyOnboardingAuditTask> {
    const result = input.result as string;
    if (result !== 'approved' && result !== 'rejected') {
      throw new CompanyOnboardingDomainError(
        CompanyOnboardingErrorCode.InvalidReviewResult,
        'review result must be approved or rejected',
      );
    }
    const rejectReason = input.rejectReason?.trim();
    if (result === 'rejected' && !rejectReason) {
      throw new CompanyOnboardingDomainError(
        CompanyOnboardingErrorCode.RejectReasonRequired,
        'rejectReason is required when result is rejected',
      );
    }
    if (result === 'rejected' && rejectReason && rejectReason.length > 100) {
      throw new CompanyOnboardingDomainError(
        CompanyOnboardingErrorCode.RejectReasonRequired,
        'rejectReason must be 1-100 characters',
      );
    }

    const task = await this.getByIdRuntime(input.auditTaskId);
    const latestTask = await this.repository.findLatestByUniqueKeyRuntime(task.uniqueKey);
    if (!latestTask || latestTask.auditTaskId !== task.auditTaskId) {
      throw new CompanyOnboardingDomainError(
        CompanyOnboardingErrorCode.StaleAuditTask,
        'Company onboarding audit task is not the current latest task',
      );
    }
    if (task.status === 'third_party_pending' || task.status === 'third_party_failed') {
      throw new CompanyOnboardingDomainError(
        CompanyOnboardingErrorCode.TerminalAuditTask,
        'Company onboarding audit task is waiting for third-party verification',
      );
    }
    if (task.status === 'approved' || (task.status === 'rejected' && result !== 'approved')) {
      throw new CompanyOnboardingDomainError(
        CompanyOnboardingErrorCode.TerminalAuditTask,
        'Company onboarding audit task is already terminal',
      );
    }

    const nextStatus: CompanyOnboardingAuthStatus = result;
    const reviewedAt = new Date().toISOString();
    const reviewedTask: CompanyOnboardingAuditTask = {
      ...task,
      authStatus: nextStatus,
      status: nextStatus,
      rejectReason: result === 'rejected' ? rejectReason ?? null : null,
      reviewedAt,
      latestUpdatedAt: reviewedAt,
      reviewerId: input.reviewerId ?? null,
    };
    const auditHistory = {
      auditTaskId: task.auditTaskId,
      uniqueKey: task.uniqueKey,
      operation: nextStatus === 'approved' ? CompanyOnboardingLogOperations.Approve : CompanyOnboardingLogOperations.Reject,
      fromStatus: task.status,
      toStatus: nextStatus,
      operatorId: input.reviewerId ?? null,
      reason: reviewedTask.rejectReason,
      createdAt: reviewedAt,
    };
    const operationLog = {
      auditTaskId: task.auditTaskId,
      action: 'review' as const,
      operatorId: input.reviewerId ?? null,
      createdAt: reviewedAt,
    };
    return this.repository.saveReviewRuntime(reviewedTask, auditHistory, operationLog);
  }

  async applyThirdPartyVerificationResult(input: ApplyThirdPartyCompanyOnboardingResultInput): Promise<CompanyOnboardingAuditTask> {
    const config = input.config ?? defaultCompanyOnboardingAuditConfig;
    const task = this.getById(input.auditTaskId);
    const latestTask = this.repository.findLatestByUniqueKey(task.uniqueKey);

    if (!latestTask || latestTask.auditTaskId !== task.auditTaskId) {
      throw new CompanyOnboardingDomainError(
        CompanyOnboardingErrorCode.StaleAuditTask,
        'Company onboarding audit task is not the current latest task'
      );
    }

    if (task.status !== 'third_party_pending') {
      throw new CompanyOnboardingDomainError(
        CompanyOnboardingErrorCode.TerminalAuditTask,
        'Company onboarding audit task is not waiting for third-party verification'
      );
    }

    const now = new Date().toISOString();
    const thirdPartyPassed = input.result === 'passed';
    const nextStatus: CompanyOnboardingAuthStatus = thirdPartyPassed
      ? this.resolveStatusAfterThirdPartyPassed(config)
      : this.resolveStatusAfterThirdPartyFailed(config);
    const reviewedTask = {
      ...task,
      authStatus: nextStatus,
      status: nextStatus,
      rejectReason: thirdPartyPassed ? null : input.reason?.trim() || '第三方认证失败',
      reviewedAt: nextStatus === 'approved' || nextStatus === 'rejected' ? now : task.reviewedAt,
      latestUpdatedAt: now
    };

    this.repository.appendAuditHistory({
      auditTaskId: task.auditTaskId,
      uniqueKey: task.uniqueKey,
      operation: thirdPartyPassed ? CompanyOnboardingLogOperations.ThirdPartyPassed : CompanyOnboardingLogOperations.ThirdPartyFailed,
      fromStatus: task.status,
      toStatus: nextStatus,
      operatorId: null,
      reason: input.reason?.trim() || null,
      createdAt: now
    });
    this.repository.appendOperationLog({
      auditTaskId: task.auditTaskId,
      action: 'third_party_result',
      operatorId: null,
      createdAt: now
    });

    return this.repository.saveReview(reviewedTask);
  }

  countAuditHistory(auditTaskId: string): number {
    return this.repository.countAuditHistory(auditTaskId);
  }

  countOperationLogs(auditTaskId: string): number {
    return this.repository.countOperationLogs(auditTaskId);
  }

  getLogsByAuditTaskId(auditTaskId: string): CompanyOnboardingAuditLogsResult {
    const task = this.getById(auditTaskId);

    return {
      profile: {
        adminMobile: task.company.adminMobile,
        companyName: task.company.companyName,
        companyShortName: task.company.companyShortName,
        unifiedSocialCreditCode: task.company.unifiedSocialCreditCode,
        landlinePhone: task.company.landlinePhone ?? undefined
      },
      logs: this.repository.listAuditHistoryByAuditTaskId(task.auditTaskId).map((entry) => ({
        operation: entry.operation,
        time: entry.createdAt,
        remark: entry.reason
      }))
    };
  }

  async getLogsByAuditTaskIdRuntime(auditTaskId: string): Promise<CompanyOnboardingAuditLogsResult> {
    const task = await this.getByIdRuntime(auditTaskId);
    const logs = await this.repository.listAuditHistoryByAuditTaskIdRuntime(task.auditTaskId);
    return {
      profile: {
        adminMobile: task.company.adminMobile,
        companyName: task.company.companyName,
        companyShortName: task.company.companyShortName,
        unifiedSocialCreditCode: task.company.unifiedSocialCreditCode,
        landlinePhone: task.company.landlinePhone ?? undefined,
      },
      logs: logs.map((entry) => ({
        operation: entry.operation,
        time: entry.createdAt,
        remark: entry.reason,
      })),
    };
  }

  getAuditTaskCountsRuntime(auditTaskId: string) {
    return this.repository.getAuditTaskCountsRuntime(auditTaskId);
  }

  private validateSubmission(
    input: SubmitCompanyOnboardingInput,
    requireBusinessLicense: boolean,
    requireCompanySize: boolean,
  ): void {
    const requiredFields: Array<[keyof SubmitCompanyOnboardingInput, string]> = [
      ['companyId', 'companyId is required'],
      ['adminMobile', 'adminMobile is required'],
      ['companyName', 'companyName is required'],
      ['unifiedSocialCreditCode', 'unifiedSocialCreditCode is required'],
      ['legalPersonName', 'legalPersonName is required'],
      ['registeredAddress', 'registeredAddress is required'],
      ['recruitmentContactName', 'recruitmentContactName is required'],
      ['recruitmentContactMobile', 'recruitmentContactMobile is required']
    ];

    for (const [field, message] of requiredFields) {
      const value = input[field];

      if (typeof value !== 'string' || !value.trim()) {
        throw new CompanyOnboardingDomainError(CompanyOnboardingErrorCode.InvalidSubmission, message);
      }
    }

    if (!companyNatureOptions.includes(input.companyNature)) {
      throw new CompanyOnboardingDomainError(CompanyOnboardingErrorCode.InvalidSubmission, 'companyNature is invalid');
    }
    if (requireCompanySize && !input.companySize) {
      throw new CompanyOnboardingDomainError(CompanyOnboardingErrorCode.InvalidSubmission, 'companySize is required');
    }
    if (input.companySize && !companySizeOptions.includes(input.companySize)) {
      throw new CompanyOnboardingDomainError(CompanyOnboardingErrorCode.InvalidSubmission, 'companySize is invalid');
    }

    if (!companyIndustryOptions.includes(input.industry)) {
      throw new CompanyOnboardingDomainError(CompanyOnboardingErrorCode.InvalidSubmission, 'industry is invalid');
    }

    if (input.companyName.trim().length > 30) {
      throw new CompanyOnboardingDomainError(CompanyOnboardingErrorCode.InvalidSubmission, 'companyName must be 1-30 characters');
    }

    if (input.companyShortName && input.companyShortName.trim().length > 10) {
      throw new CompanyOnboardingDomainError(CompanyOnboardingErrorCode.InvalidSubmission, 'companyShortName must be 1-10 characters');
    }

    if (!/^[A-Za-z0-9]{18}$/.test(input.unifiedSocialCreditCode.trim())) {
      throw new CompanyOnboardingDomainError(CompanyOnboardingErrorCode.InvalidSubmission, 'unifiedSocialCreditCode must be 18 letters or digits');
    }

    if (input.legalPersonName.trim().length > 15) {
      throw new CompanyOnboardingDomainError(CompanyOnboardingErrorCode.InvalidSubmission, 'legalPersonName must be 1-15 characters');
    }

    if (input.registeredAddress.trim().length > 30) {
      throw new CompanyOnboardingDomainError(CompanyOnboardingErrorCode.InvalidSubmission, 'registeredAddress must be 1-30 characters');
    }

    if (input.recruitmentContactName.trim().length > 15) {
      throw new CompanyOnboardingDomainError(CompanyOnboardingErrorCode.InvalidSubmission, 'recruitmentContactName must be 1-15 characters');
    }

    if (!/^\d{11}$/.test(input.recruitmentContactMobile.trim())) {
      throw new CompanyOnboardingDomainError(CompanyOnboardingErrorCode.InvalidSubmission, 'recruitmentContactMobile is invalid');
    }

    if (input.landlinePhone && !/^\d{3,4}\d{8}$/.test(input.landlinePhone.trim())) {
      throw new CompanyOnboardingDomainError(CompanyOnboardingErrorCode.InvalidSubmission, 'landlinePhone is invalid');
    }

    if (input.contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.contactEmail.trim())) {
      throw new CompanyOnboardingDomainError(CompanyOnboardingErrorCode.InvalidSubmission, 'contactEmail is invalid');
    }

    if (requireBusinessLicense && (!input.businessLicenseFile?.fileId?.trim() || !input.businessLicenseFile.fileName?.trim() || !input.businessLicenseFile.fileUrl?.trim())) {
      throw new CompanyOnboardingDomainError(CompanyOnboardingErrorCode.InvalidSubmission, 'businessLicenseFile is required');
    }

    for (const tag of input.accessibilityTags ?? []) {
      if (!accessibilityTagOptions.includes(tag)) {
        throw new CompanyOnboardingDomainError(CompanyOnboardingErrorCode.InvalidSubmission, 'accessibilityTags contains invalid option');
      }
    }
  }

  private buildUniqueKey(adminMobile: string, unifiedSocialCreditCode: string, companyName: string): string {
    return `${adminMobile.trim()}|${unifiedSocialCreditCode.trim()}|${companyName.trim()}`;
  }

  private resolveInitialStatus(config: CompanyOnboardingAuditConfig): CompanyOnboardingAuthStatus {
    if (config.enableThirdPartyVerification) {
      return 'third_party_pending';
    }

    return config.enablePlatformAudit ? 'platform_pending' : 'approved';
  }

  private resolveStatusAfterThirdPartyPassed(config: CompanyOnboardingAuditConfig): CompanyOnboardingAuthStatus {
    return config.enablePlatformAudit ? 'platform_pending' : 'approved';
  }

  private resolveStatusAfterThirdPartyFailed(config: CompanyOnboardingAuditConfig): CompanyOnboardingAuthStatus {
    return config.enablePlatformAudit ? 'third_party_failed' : 'rejected';
  }

  private isCompanyOnboardingAuthStatus(status: string | undefined): status is CompanyOnboardingAuthStatus {
    return (
      status === 'third_party_pending' ||
      status === 'third_party_failed' ||
      status === 'platform_pending' ||
      status === 'approved' ||
      status === 'rejected'
    );
  }
}
