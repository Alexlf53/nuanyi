import { SharedErrorCode } from '@nuanyi/shared-kernel';

export enum CompanyOnboardingErrorCode {
  AuditTaskNotFound = 'COMPANY_ONBOARDING_AUDIT_TASK_NOT_FOUND',
  InvalidReviewResult = 'COMPANY_ONBOARDING_INVALID_REVIEW_RESULT',
  InvalidSubmission = 'COMPANY_ONBOARDING_INVALID_SUBMISSION',
  FileMetadataNotFound = 'COMPANY_ONBOARDING_FILE_METADATA_NOT_FOUND',
  StaleAuditTask = SharedErrorCode.StaleAuditTask,
  TerminalAuditTask = 'COMPANY_ONBOARDING_TERMINAL_AUDIT_TASK',
  RejectReasonRequired = 'COMPANY_ONBOARDING_REJECT_REASON_REQUIRED'
}

export class CompanyOnboardingDomainError extends Error {
  constructor(
    readonly code: CompanyOnboardingErrorCode,
    message: string
  ) {
    super(message);
    this.name = 'CompanyOnboardingDomainError';
  }
}
