import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import {
  DisabilityCertificationDomainError,
  DisabilityCertificationErrorCode,
} from '../domain/disability-certification/disability-certification.errors';

export function mapDisabilityCertificationDomainError(error: unknown): never {
  if (error instanceof DisabilityCertificationDomainError) {
    switch (error.code) {
      case DisabilityCertificationErrorCode.AuditTaskNotFound:
        throw new NotFoundException(error.message);
      case DisabilityCertificationErrorCode.InvalidQuery:
      case DisabilityCertificationErrorCode.InvalidReviewResult:
      case DisabilityCertificationErrorCode.InvalidSubmission:
      case DisabilityCertificationErrorCode.RejectReasonRequired:
        throw new BadRequestException(error.message);
      case DisabilityCertificationErrorCode.SubmissionConflict:
      case DisabilityCertificationErrorCode.TerminalAuditTask:
        throw new ConflictException(error.message);
    }
  }

  throw error;
}
