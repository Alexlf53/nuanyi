import {
  DisabilityCertificationDomainError,
  DisabilityCertificationErrorCode,
} from '../domain/disability-certification/disability-certification.errors';
import { createDisabilityCertificationHttpException } from './disability-certification-error-response';

export function mapDisabilityCertificationDomainError(error: unknown): never {
  if (error instanceof DisabilityCertificationDomainError) {
    switch (error.code) {
      case DisabilityCertificationErrorCode.AuditTaskNotFound:
        throw createDisabilityCertificationHttpException(404, error.code, error.message);
      case DisabilityCertificationErrorCode.InvalidQuery:
      case DisabilityCertificationErrorCode.InvalidReviewResult:
      case DisabilityCertificationErrorCode.InvalidSubmission:
      case DisabilityCertificationErrorCode.InvalidUploadPreparation:
      case DisabilityCertificationErrorCode.RejectReasonRequired:
        throw createDisabilityCertificationHttpException(400, error.code, error.message);
      case DisabilityCertificationErrorCode.SubmissionConflict:
      case DisabilityCertificationErrorCode.TerminalAuditTask:
        throw createDisabilityCertificationHttpException(409, error.code, error.message);
    }
  }

  throw error;
}
