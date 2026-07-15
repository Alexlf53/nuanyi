export enum MiniappApplicationErrorCode {
  ScopeRequired = 'MINIAPP_APPLICATION_SCOPE_REQUIRED',
  ScopeDenied = 'AUTH_DATA_SCOPE_DENIED',
  ApplicationNotFound = 'MINIAPP_APPLICATION_NOT_FOUND',
  JobNotFound = 'MINIAPP_APPLICATION_JOB_NOT_FOUND',
  JobNotPublished = 'MINIAPP_APPLICATION_JOB_NOT_PUBLISHED',
  RealnameRequired = 'MINIAPP_APPLICATION_REALNAME_REQUIRED',
  DisabilityCertificationRequired = 'MINIAPP_APPLICATION_DISABILITY_CERTIFICATION_REQUIRED',
  ResumeIncomplete = 'MINIAPP_APPLICATION_RESUME_INCOMPLETE',
  DuplicateApplication = 'MINIAPP_APPLICATION_DUPLICATE',
}

export class MiniappApplicationDomainError extends Error {
  constructor(
    readonly code: MiniappApplicationErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'MiniappApplicationDomainError';
  }
}
