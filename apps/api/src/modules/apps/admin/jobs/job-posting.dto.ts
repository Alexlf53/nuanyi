import {
  type AdminJobPostingAuditBatchApproveRequestDto,
  type AdminJobPostingAuditBatchApproveResponseDto,
  type JobPostingAuditLogsDto,
  type JobPostingAuditTaskListDto,
  type JobPostingAuditTaskDto,
  type JobPostingDto,
  type ReviewJobPostingRequestDto,
} from '@nuanyi/shared-kernel';

export type AdminJobPostingAuditTaskDto = JobPostingAuditTaskDto;
export type AdminJobPostingAuditTaskListDto = JobPostingAuditTaskListDto;
export type AdminJobPostingDetailDto = JobPostingDto;
export type AdminJobPostingLogsDto = JobPostingAuditLogsDto;
export type ReviewAdminJobPostingRequestDto = ReviewJobPostingRequestDto & {
  reviewerId?: string;
};
export type BatchApproveAdminJobPostingAuditRequestDto = AdminJobPostingAuditBatchApproveRequestDto;
export type BatchApproveAdminJobPostingAuditResponseDto = AdminJobPostingAuditBatchApproveResponseDto;
