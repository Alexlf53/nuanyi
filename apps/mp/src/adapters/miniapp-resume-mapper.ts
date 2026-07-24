import type { ResumeCenterViewModel, ResumeEditForm } from '@/types/models';
import type {
  ResumeEducationExperienceDto,
  ResumeGender,
  ResumeWorkExperienceDto,
} from '@nuanyi/shared-kernel';
import type {
  PrepareMiniappResumeAttachmentUploadRequestDto,
  ResumeAttachmentReadDto,
} from '@nuanyi/shared-kernel';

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
  wechat?: string;
  gender?: ResumeGender;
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
  educationExperiences: ResumeEducationExperienceDto[];
  workExperiences: ResumeWorkExperienceDto[];
  skills: string[];
}

export type ResumeAttachmentViewDto = ResumeAttachmentReadDto;
export type CreateResumeAttachmentRequestDto = PrepareMiniappResumeAttachmentUploadRequestDto;

export interface MiniappResumeDto {
  resumeId: string;
  userId: string;
  basicInfo: ResumeBasicInfoDto;
  disabilityInfo: ResumeDisabilityInfoDto;
  jobExpectations: ResumeJobExpectationDto[];
  experienceSummary: ResumeExperienceSummaryDto;
  accessibilityTags: string[];
  attachments: ResumeAttachmentViewDto[];
  personalAdvantage?: string;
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
  personalAdvantage?: string;
}

export interface ResumeAttachmentViewModel {
  attachmentId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  fileSizeText: string;
  uploadedAt: string;
  downloadUrl?: string;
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

function formatFileSize(fileSize?: number) {
  if (typeof fileSize !== 'number' || Number.isNaN(fileSize) || fileSize <= 0) {
    return '大小待同步';
  }

  if (fileSize < 1024 * 1024) {
    return `${Math.max(1, Math.round(fileSize / 1024))}KB`;
  }

  return `${(fileSize / 1024 / 1024).toFixed(1)}MB`;
}

function maskWechat(value?: string) {
  const text = firstText(value);
  if (!text) {
    return '微信待补充';
  }

  if (text.length <= 5) {
    return text;
  }

  return `${text.slice(0, 3)}***${text.slice(-2)}`;
}

function formatBirthMonthToAge(birthMonth?: string) {
  const year = Number.parseInt(birthMonth?.slice(0, 4) ?? '', 10);
  if (!Number.isFinite(year)) {
    return '年龄待补充';
  }

  return `${Math.max(new Date().getFullYear() - year, 0)}岁`;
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
  const educationExperiences = dto.experienceSummary?.educationExperiences ?? [];
  const workExperiences = dto.experienceSummary?.workExperiences ?? [];
  const attachments = (dto.attachments ?? []).map(mapResumeAttachmentViewModel);
  const educationCount = educationExperiences.length;
  const workCount = workExperiences.length;
  const skills = normalizeTexts(dto.experienceSummary?.skills);

  return {
    resumeId: dto.resumeId,
    userId: dto.userId,
    basicInfo: {
      name: firstText(basicInfo.name) ?? '姓名待补充',
      mobile: firstText(basicInfo.mobile),
      mobileMasked: firstText(basicInfo.mobileMasked, basicInfo.mobile) ?? '手机号待补充',
      wechat: firstText(basicInfo.wechat),
      wechatMasked: maskWechat(basicInfo.wechat),
      genderText: firstText(basicInfo.gender) ?? '性别待补充',
      birthMonth: firstText(basicInfo.birthMonth),
      ageText: formatBirthMonthToAge(basicInfo.birthMonth),
      highestEducation: firstText(basicInfo.highestEducation) ?? '学历待补充',
      workYears: firstText(basicInfo.workYears) ?? '工作年限待补充',
      city: firstText(expectation?.cities?.[0]) ?? '城市待补充'
    },
    personalAdvantage: firstText(dto.personalAdvantage) ?? '个人优势待补充，点击编辑完善。',
    workExperiences: workExperiences.map((item, index) => ({
      id: `work-${index + 1}`,
      title: firstText(item.title) ?? '工作经历',
      organization: firstText(item.company) ?? '公司待补充',
      period: formatExperiencePeriod(item.startMonth, item.endMonth, item.isCurrent),
      summary: firstText(item.description) ?? '工作内容待补充',
      performance: firstText(item.performance),
      startMonth: item.startMonth,
      endMonth: item.endMonth ?? undefined,
      isCurrent: item.isCurrent,
    })),
    educationExperiences: educationExperiences.map((item, index) => ({
      id: `education-${index + 1}`,
      title: firstText(item.degree, item.major) ?? '教育经历',
      organization: firstText(item.school) ?? '学校待补充',
      period: formatExperiencePeriod(item.startMonth, item.endMonth),
      summary: firstText(item.major) ?? '专业待补充',
      startMonth: item.startMonth,
      endMonth: item.endMonth,
    })),
    skills,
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
    latestAttachment: attachments[0],
    summary: {
      educationCount,
      workCount,
      skills,
      attachmentCount: attachments.length
    },
    accessibilityTags: normalizeTexts(dto.accessibilityTags),
    completion: {
      score: normalizeScore(completion.score),
      missingItems: normalizeTexts(completion.missingItems)
    },
    updatedAt: firstText(dto.updatedAt) ?? ''
  };
}

function formatExperiencePeriod(startMonth?: string, endMonth?: string | null, isCurrent?: boolean) {
  if (!startMonth) {
    return '时间待补充';
  }

  if (isCurrent) {
    return `${startMonth} - 至今`;
  }

  return endMonth ? `${startMonth} - ${endMonth}` : '时间待补充';
}

export function mapResumeAttachmentViewModel(attachment: ResumeAttachmentViewDto): ResumeAttachmentViewModel {
  return {
    attachmentId: attachment.attachmentId,
    fileName: attachment.fileName,
    fileType: attachment.fileType,
    fileSize: attachment.fileSize,
    fileSizeText: formatFileSize(attachment.fileSize),
    uploadedAt: attachment.uploadedAt,
    downloadUrl: attachment.downloadUrl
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
