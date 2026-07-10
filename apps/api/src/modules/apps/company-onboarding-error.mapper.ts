import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import {
  CompanyOnboardingDomainError,
  CompanyOnboardingErrorCode
} from '../domain/company-onboarding/company-onboarding.errors';

export function mapCompanyOnboardingDomainError(error: unknown): never {
  if (error instanceof CompanyOnboardingDomainError) {
    switch (error.code) {
      case CompanyOnboardingErrorCode.AuditTaskNotFound:
      case CompanyOnboardingErrorCode.FileMetadataNotFound:
        throw new NotFoundException(error.message);
      case CompanyOnboardingErrorCode.InvalidReviewResult:
      case CompanyOnboardingErrorCode.InvalidSubmission:
      case CompanyOnboardingErrorCode.RejectReasonRequired:
        throw new BadRequestException(error.message);
      case CompanyOnboardingErrorCode.StaleAuditTask:
      case CompanyOnboardingErrorCode.TerminalAuditTask:
        throw new ConflictException(error.message);
    }
  }

  throw error;
}
