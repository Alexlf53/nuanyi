import type { CandidateRecord } from './candidate-contract';

export interface CandidateApiListItemDto {
  candidateId?: string;
  name?: string;
  mobileMasked?: string;
  city?: string;
  highestEducation?: string;
  workYears?: string;
  expectedPosition?: string;
  expectedCity?: string;
  expectedSalary?: string;
}

export interface CandidateApiDetailDto extends CandidateApiListItemDto {
  mobile?: string;
  disabilityInfo?: string;
  certificationStatus?: string;
  accessibilityTags?: string[];
  skills?: string[];
  educationSummary?: string;
  workSummary?: string;
  attachmentResumeName?: string;
  attachmentResumeUrl?: string;
}

export function fromCandidateListItemDto(dto: CandidateApiListItemDto): CandidateRecord {
  const candidateId = dto.candidateId;
  if (!candidateId) {
    throw new Error('人才列表缺少候选人标识');
  }

  return {
    candidateId,
    candidateName: dto.name ?? '未命名候选人',
    mobile: dto.mobileMasked ?? '等待 API 完整手机号',
    maskedMobile: dto.mobileMasked ?? '联系方式未授权',
    city: dto.city ?? '待填写',
    highestEducation: dto.highestEducation ?? '未填写',
    workYears: dto.workYears ?? '未填写',
    expectedPosition: dto.expectedPosition ?? '未填写',
    expectedCity: dto.expectedCity ?? '未填写',
    expectedSalary: dto.expectedSalary ?? '未填写',
    disabilityInfo: '详情中查看',
    certificationStatus: '详情中查看',
    accessibilityTags: [],
    skills: [],
    educationSummary: dto.highestEducation ?? '未填写',
    workSummary: dto.workYears ?? '未填写',
    detailContactNote: '人才搜索列表按产品口径脱敏展示联系方式。',
    latestNote: '人才搜索首轮入口，当前仅支持查看详情与附件下载。',
  };
}

export function fromCandidateDetailDto(dto: CandidateApiDetailDto): CandidateRecord {
  const record = fromCandidateListItemDto(dto);

  return {
    ...record,
    mobile: dto.mobile ?? record.mobile,
    disabilityInfo: dto.disabilityInfo ?? '未填写',
    certificationStatus: dto.certificationStatus ?? '未填写',
    accessibilityTags: dto.accessibilityTags ?? [],
    skills: dto.skills ?? [],
    educationSummary: dto.educationSummary ?? record.educationSummary,
    workSummary: dto.workSummary ?? record.workSummary,
    attachmentResumeName: dto.attachmentResumeName,
    attachmentResumeUrl: dto.attachmentResumeUrl,
    detailContactNote: '人才搜索场景详情当前按产品口径展示完整手机号；不展示敏感证件信息。',
  };
}
