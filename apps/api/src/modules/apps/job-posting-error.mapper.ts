import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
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
      case JobPostingErrorCode.InvalidSubmission:
      case JobPostingErrorCode.RejectReasonRequired:
        throw new BadRequestException(error.message);
    }
  }

  throw error;
}
