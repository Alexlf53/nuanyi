export enum JobPostingErrorCode {
  CompanyNotApproved = 'JOB_POSTING_COMPANY_NOT_APPROVED',
  InvalidSubmission = 'JOB_POSTING_INVALID_SUBMISSION',
  InvalidTransition = 'JOB_POSTING_INVALID_TRANSITION',
  ScopeMismatch = 'JOB_POSTING_SCOPE_MISMATCH',
  JobNotFound = 'JOB_POSTING_NOT_FOUND',
  AuditTaskNotFound = 'JOB_POSTING_AUDIT_TASK_NOT_FOUND',
  RejectReasonRequired = 'JOB_POSTING_REJECT_REASON_REQUIRED',
  PersistenceUnavailable = 'JOB_POSTING_PERSISTENCE_UNAVAILABLE',
}

export class JobPostingDomainError extends Error {
  constructor(
    readonly code: JobPostingErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'JobPostingDomainError';
  }
}
