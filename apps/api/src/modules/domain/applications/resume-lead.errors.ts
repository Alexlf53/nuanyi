export enum MiniappApplicationErrorCode {
  ScopeRequired = 'MINIAPP_APPLICATION_SCOPE_REQUIRED',
  JobNotFound = 'MINIAPP_APPLICATION_JOB_NOT_FOUND',
  JobNotPublished = 'MINIAPP_APPLICATION_JOB_NOT_PUBLISHED',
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
