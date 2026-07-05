export enum DisabilityCertificationErrorCode {
  AuditTaskNotFound = 'DISABILITY_CERTIFICATION_AUDIT_TASK_NOT_FOUND',
  InvalidQuery = 'DISABILITY_CERTIFICATION_INVALID_QUERY',
  InvalidReviewResult = 'DISABILITY_CERTIFICATION_INVALID_REVIEW_RESULT',
  InvalidSubmission = 'DISABILITY_CERTIFICATION_INVALID_SUBMISSION',
  InvalidUploadPreparation = 'DISABILITY_CERTIFICATION_INVALID_UPLOAD_PREPARATION',
  RejectReasonRequired = 'DISABILITY_CERTIFICATION_REJECT_REASON_REQUIRED',
  SubmissionConflict = 'DISABILITY_CERTIFICATION_SUBMISSION_CONFLICT',
  TerminalAuditTask = 'DISABILITY_CERTIFICATION_TERMINAL_AUDIT_TASK',
}

export class DisabilityCertificationDomainError extends Error {
  constructor(
    readonly code: DisabilityCertificationErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'DisabilityCertificationDomainError';
  }
}
