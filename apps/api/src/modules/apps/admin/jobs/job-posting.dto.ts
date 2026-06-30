import {
  type JobPostingAuditLogsDto,
  type JobPostingAuditTaskDto,
  type JobPostingDto,
  type ReviewJobPostingRequestDto,
} from '@nuanyi/shared-kernel';

export type AdminJobPostingAuditTaskDto = JobPostingAuditTaskDto;
export type AdminJobPostingDetailDto = JobPostingDto;
export type AdminJobPostingLogsDto = JobPostingAuditLogsDto;
export type ReviewAdminJobPostingRequestDto = ReviewJobPostingRequestDto & {
  reviewerId?: string;
};
