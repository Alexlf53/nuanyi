import type {
  DisabilityCertificationAuditActionResultDto,
  DisabilityCertificationAuditDetailDto,
  DisabilityCertificationAuditListItemDto,
  DisabilityCertificationAuditLogsDto,
  DisabilityCertificationAuditQueryDto,
  DisabilityCertificationAuditStatusHistoryDto,
  ReviewDisabilityCertificationAuditRequestDto,
} from '@nuanyi/shared-kernel';

export type AdminDisabilityCertificationAuditQueryDto = DisabilityCertificationAuditQueryDto;
export type AdminDisabilityCertificationAuditListItemDto = DisabilityCertificationAuditListItemDto;
export type AdminDisabilityCertificationAuditDetailDto = DisabilityCertificationAuditDetailDto;
export type AdminDisabilityCertificationAuditLogsDto = DisabilityCertificationAuditLogsDto;
export type AdminDisabilityCertificationAuditStatusHistoryDto = DisabilityCertificationAuditStatusHistoryDto;
export type ReviewAdminDisabilityCertificationAuditRequestDto =
  ReviewDisabilityCertificationAuditRequestDto & {
    reviewerId?: string;
  };
export type AdminDisabilityCertificationAuditActionResultDto =
  DisabilityCertificationAuditActionResultDto;
