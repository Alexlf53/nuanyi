import { BadRequestException, ConflictException, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { JobPostingDomainError, JobPostingErrorCode } from '../domain/jobs/job-posting.errors';
import { createDataScopeDeniedException } from '../foundation/auth/data-scope-policy';

export function mapJobPostingDomainError(error: unknown): never {
  if (error instanceof JobPostingDomainError) {
    switch (error.code) {
      case JobPostingErrorCode.AuditTaskNotFound:
      case JobPostingErrorCode.JobNotFound:
        throw new NotFoundException(error.message);
      case JobPostingErrorCode.CompanyNotApproved:
      case JobPostingErrorCode.InvalidTransition:
        throw new ConflictException(error.message);
      case JobPostingErrorCode.ScopeMismatch:
        throw createDataScopeDeniedException();
      case JobPostingErrorCode.PersistenceUnavailable:
        throw new ServiceUnavailableException({
          success: false,
          error: { code: error.code, message: error.message },
        });
      case JobPostingErrorCode.InvalidSubmission:
      case JobPostingErrorCode.RejectReasonRequired:
        throw new BadRequestException(error.message);
    }
  }

  throw error;
}
