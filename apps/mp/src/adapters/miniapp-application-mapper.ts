export interface MiniappApiResponse<T> {
  success?: boolean;
  data?: T;
  traceId?: string;
}

export type MiniappApplicationPrecheckBlockReason =
  | 'job_not_found'
  | 'job_not_published'
  | 'resume_incomplete'
  | 'duplicate_application'
  | 'realname_required'
  | 'disability_certification_required';

export interface ResumeCompletionDto {
  score: number;
  missingItems: string[];
}

export interface MiniappApplicationCreateRequestDto {
  jobId: string;
}

export type MiniappApplicationPrecheckRequestDto =
  MiniappApplicationCreateRequestDto;

export interface MiniappApplicationPrecheckResultDto {
  canApply: boolean;
  jobId: string;
  jobTitle?: string;
  companyId?: string;
  companyName?: string;
  resumeId: string;
  resumeCompletion: ResumeCompletionDto;
  blockReasons: MiniappApplicationPrecheckBlockReason[];
  existingApplicationId?: string;
}

export interface MiniappApplicationCreateResultDto {
  applicationId: string;
  leadId: string;
  status: string;
  leadStatus: string;
  submittedAt: string;
  job: {
    jobId: string;
    title: string;
    standardJobName?: string;
    companyId: string;
    companyName: string;
    salaryMode: 'range' | 'negotiable';
    salaryMin?: number;
    salaryMax?: number;
    salaryMonths?: number;
    headcount: number;
    experienceRequirement: string;
    educationRequirement: string;
    tags: string[];
    accessibilityTags: string[];
    benefits: string[];
    description: string;
    workTime?: string;
    province: string;
    city: string;
    district?: string;
    address: string;
    latitude: number;
    longitude: number;
    coordinateSystem: 'BD-09';
    publishedAt: string;
    updatedAt: string;
  };
  company: {
    companyId: string;
    companyName: string;
  };
  resumeSnapshot: {
    resumeSnapshotId: string;
    resumeId: string;
    completion: ResumeCompletionDto;
  };
}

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

export type MiniappApplicationPrecheckResponse =
  | MiniappApiResponse<MiniappApplicationPrecheckResultDto>
  | MiniappApplicationPrecheckResultDto;

export type MiniappApplicationCreateResponse =
  | MiniappApiResponse<MiniappApplicationCreateResultDto>
  | MiniappApplicationCreateResultDto;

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

function normalizeScore(score?: number) {
  if (typeof score !== 'number' || Number.isNaN(score)) {
    return 0;
  }

  return Math.max(0, Math.min(100, Math.round(score)));
}

function normalizeCompletion(
  completion?: ResumeCompletionDto,
): ResumeCompletionDto {
  return {
    score: normalizeScore(completion?.score),
    missingItems: Array.isArray(completion?.missingItems)
      ? completion.missingItems.filter(
          (item): item is string =>
            typeof item === 'string' && item.trim().length > 0,
        )
      : [],
  };
}

function unwrapResponse<T>(response: MiniappApiResponse<T> | T): T | undefined {
  if (
    'success' in (response as MiniappApiResponse<T>) &&
    (response as MiniappApiResponse<T>).success === false
  ) {
    return undefined;
  }

  if (
    'data' in (response as MiniappApiResponse<T>) &&
    (response as MiniappApiResponse<T>).data
  ) {
    return (response as MiniappApiResponse<T>).data;
  }

  return response as T;
}

export function mapApplicationBlockReason(
  reason: MiniappApplicationPrecheckBlockReason,
) {
  return blockReasonText[reason] ?? '暂不可投递';
}

export function mapMiniappApplicationPrecheckResponse(
  response: MiniappApplicationPrecheckResponse,
): ApplicationPrecheckViewModel | undefined {
  const dto = unwrapResponse<MiniappApplicationPrecheckResultDto>(response);
  if (!dto) {
    return undefined;
  }

  const blockReasons = Array.isArray(dto.blockReasons) ? dto.blockReasons : [];

  return {
    canApply: Boolean(dto.canApply),
    jobId: dto.jobId,
    jobTitle: firstText(dto.jobTitle) ?? '职位信息待同步',
    companyName: firstText(dto.companyName) ?? '企业信息待同步',
    resumeId: dto.resumeId,
    resumeCompletion: normalizeCompletion(dto.resumeCompletion),
    blockReasons,
    blockMessages: blockReasons.map(mapApplicationBlockReason),
    existingApplicationId: firstText(dto.existingApplicationId),
  };
}

export function mapMiniappApplicationCreateResponse(
  response: MiniappApplicationCreateResponse,
): ApplicationCreateViewModel | undefined {
  const dto = unwrapResponse<MiniappApplicationCreateResultDto>(response);
  if (!dto) {
    return undefined;
  }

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
    resumeSnapshotCompletion: normalizeCompletion(
      dto.resumeSnapshot.completion,
    ),
  };
}
