import type {
  MiniappApplicationCreateRequestDto,
  MiniappApplicationCreateResultDto,
  MiniappApplicationPrecheckBlockReason,
  MiniappApplicationPrecheckRequestDto,
  MiniappApplicationPrecheckResultDto,
  ResumeCompletionDto,
} from '@nuanyi/shared-kernel';

export type {
  MiniappApplicationCreateRequestDto,
  MiniappApplicationCreateResultDto,
  MiniappApplicationPrecheckBlockReason,
  MiniappApplicationPrecheckRequestDto,
  MiniappApplicationPrecheckResultDto,
  ResumeCompletionDto,
} from '@nuanyi/shared-kernel';

export interface ApplicationPrecheckViewModel {
  canApply: boolean;
  jobId: string;
  jobTitle: string;
  companyName: string;
  resumeId: string;
  resumeCompletion: ResumeCompletionDto;
  blockReasons: MiniappApplicationPrecheckBlockReason[];
  blockMessages: string[];
  existingApplicationId?: string;
}

export interface ApplicationCreateViewModel {
  applicationId: string;
  statusText: string;
  submittedAt: string;
  jobId: string;
  jobTitle: string;
  companyId: string;
  companyName: string;
  job: MiniappApplicationCreateResultDto['job'];
  resumeSnapshotId: string;
  resumeSnapshotCompletion: ResumeCompletionDto;
}

const blockReasonText: Record<MiniappApplicationPrecheckBlockReason, string> = {
  job_not_found: '职位不存在',
  job_not_published: '职位已下架',
  resume_incomplete: '简历不完整',
  duplicate_application: '已投递',
  realname_required: '请先完成实名认证',
  disability_certification_required: '请先完成残疾人认证',
};

function firstText(...values: Array<string | null | undefined>) {
  return values
    .find((value) => typeof value === 'string' && value.trim().length > 0)
    ?.trim();
}

export function mapApplicationBlockReason(
  reason: MiniappApplicationPrecheckBlockReason,
) {
  return blockReasonText[reason];
}

export function mapMiniappApplicationPrecheckResponse(
  dto: MiniappApplicationPrecheckResultDto,
): ApplicationPrecheckViewModel {
  const blockReasons = dto.blockReasons;

  return {
    canApply: dto.canApply,
    jobId: dto.jobId,
    jobTitle: firstText(dto.jobTitle) ?? '职位信息待同步',
    companyName: firstText(dto.companyName) ?? '企业信息待同步',
    resumeId: dto.resumeId,
    resumeCompletion: dto.resumeCompletion,
    blockReasons,
    blockMessages: blockReasons.map(mapApplicationBlockReason),
    existingApplicationId: firstText(dto.existingApplicationId),
  };
}

export function mapMiniappApplicationCreateResponse(
  dto: MiniappApplicationCreateResultDto,
): ApplicationCreateViewModel {
  return {
    applicationId: dto.applicationId,
    statusText: '已投递',
    submittedAt: firstText(dto.submittedAt) ?? '',
    jobId: dto.job.jobId,
    jobTitle: firstText(dto.job.title) ?? '职位信息待同步',
    companyId: dto.company.companyId,
    companyName: firstText(dto.company.companyName) ?? '企业信息待同步',
    job: dto.job,
    resumeSnapshotId: dto.resumeSnapshot.resumeSnapshotId,
    resumeSnapshotCompletion: dto.resumeSnapshot.completion,
  };
}
