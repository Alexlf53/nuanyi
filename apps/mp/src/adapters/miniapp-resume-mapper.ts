import type { ResumeCenterViewModel, ResumeEditForm } from '@/types/models';

export interface MiniappApiResponse<T> {
  success?: boolean;
  data?: T;
  traceId?: string;
}

export interface ResumeCompletionDto {
  score: number;
  missingItems: string[];
}

export interface ResumeBasicInfoDto {
  name?: string;
  mobile?: string;
  mobileMasked?: string;
  gender?: string;
  birthMonth?: string;
  highestEducation?: string;
  workYears?: string;
}

export interface ResumeDisabilityInfoDto {
  disabilityType?: string;
  disabilityLevel?: string;
  disabilityAuthStatus?: string;
}

export interface ResumeJobExpectationDto {
  expectationId: string;
  title: string;
  cities: string[];
  salaryExpectation?: string;
  industries?: string[];
}

export interface ResumeExperienceSummaryDto {
  educationExperiences: Array<{ school: string; degree?: string; major?: string }>;
  workExperiences: Array<{ company: string; title?: string; description?: string }>;
  skills: string[];
}

export interface ResumeAttachmentViewDto {
  attachmentId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  uploadedAt: string;
}

export interface MiniappResumeDto {
  resumeId: string;
  userId: string;
  basicInfo: ResumeBasicInfoDto;
  disabilityInfo: ResumeDisabilityInfoDto;
  jobExpectations: ResumeJobExpectationDto[];
  experienceSummary: ResumeExperienceSummaryDto;
  accessibilityTags: string[];
  attachments: ResumeAttachmentViewDto[];
  completion?: ResumeCompletionDto;
  completenessScore?: number;
  missingRequiredFields?: string[];
  updatedAt: string;
}

export interface SaveMiniappResumeRequestDto {
  basicInfo?: ResumeBasicInfoDto;
  disabilityInfo?: ResumeDisabilityInfoDto;
  jobExpectations?: ResumeJobExpectationDto[];
  educationExperiences?: ResumeExperienceSummaryDto['educationExperiences'];
  workExperiences?: ResumeExperienceSummaryDto['workExperiences'];
  skills?: string[];
  accessibilityTags?: string[];
}

export type MiniappResumeResponse = MiniappApiResponse<MiniappResumeDto> | MiniappResumeDto;

function firstText(...values: Array<string | null | undefined>) {
  return values.find((value) => typeof value === 'string' && value.trim().length > 0)?.trim();
}

function normalizeTexts(values?: string[] | null) {
  return Array.isArray(values) ? values.filter((item): item is string => typeof item === 'string' && item.trim().length > 0) : [];
}

function normalizeScore(score?: number) {
  if (typeof score !== 'number' || Number.isNaN(score)) {
    return 0;
  }

  return Math.max(0, Math.min(100, Math.round(score)));
}

function unwrapResumeResponse(response: MiniappResumeResponse): MiniappResumeDto | undefined {
  if ('success' in response && response.success === false) {
    return undefined;
  }

  if ('data' in response && response.data) {
    return response.data;
  }

  return response as MiniappResumeDto;
}

export function mapMiniappResumeResponse(response: MiniappResumeResponse): ResumeCenterViewModel | undefined {
  const dto = unwrapResumeResponse(response);
  if (!dto) {
    return undefined;
  }

  const basicInfo = dto.basicInfo ?? {};
  const completion = dto.completion ?? {
    score: dto.completenessScore ?? 0,
    missingItems: dto.missingRequiredFields ?? []
  };
  const expectation = dto.jobExpectations?.[0];
  const educationCount = dto.experienceSummary?.educationExperiences?.length ?? 0;
  const workCount = dto.experienceSummary?.workExperiences?.length ?? 0;
  const skills = normalizeTexts(dto.experienceSummary?.skills);

  return {
    resumeId: dto.resumeId,
    userId: dto.userId,
    basicInfo: {
      name: firstText(basicInfo.name) ?? '姓名待补充',
      mobile: firstText(basicInfo.mobile),
      mobileMasked: firstText(basicInfo.mobileMasked, basicInfo.mobile) ?? '手机号待补充',
      highestEducation: firstText(basicInfo.highestEducation) ?? '学历待补充',
      workYears: firstText(basicInfo.workYears) ?? '工作年限待补充'
    },
    disabilityInfo: {
      disabilityType: firstText(dto.disabilityInfo?.disabilityType) ?? '残疾类别待补充',
      disabilityLevel: firstText(dto.disabilityInfo?.disabilityLevel) ?? '等级待补充',
      disabilityAuthStatus: firstText(dto.disabilityInfo?.disabilityAuthStatus) ?? '认证状态待同步'
    },
    expectation: expectation
      ? {
          title: firstText(expectation.title) ?? '岗位期望待补充',
          cities: normalizeTexts(expectation.cities),
          salaryExpectation: firstText(expectation.salaryExpectation) ?? '薪资期望待补充',
          industries: normalizeTexts(expectation.industries)
        }
      : undefined,
    summary: {
      educationCount,
      workCount,
      skills,
      attachmentCount: dto.attachments?.length ?? 0
    },
    accessibilityTags: normalizeTexts(dto.accessibilityTags),
    completion: {
      score: normalizeScore(completion.score),
      missingItems: normalizeTexts(completion.missingItems)
    },
    updatedAt: firstText(dto.updatedAt) ?? ''
  };
}

export function createResumeEditForm(resume?: ResumeCenterViewModel): ResumeEditForm {
  return {
    name: resume?.basicInfo.name === '姓名待补充' ? '' : resume?.basicInfo.name ?? '',
    mobile: resume?.basicInfo.mobile ?? ''
  };
}

export function mapResumeEditFormToSaveRequest(form: ResumeEditForm): SaveMiniappResumeRequestDto {
  return {
    basicInfo: {
      name: form.name.trim() || undefined,
      mobile: form.mobile.trim() || undefined
    }
  };
}
