import {
  accessibilityTagOptions,
  type AccessibilityTag,
  type PublicJobRecommendationReasonCode,
  type PublicJobRecommendationReasonDto,
  resumeEducationOptions,
  type ResumeEducation,
  resumeWorkYearsOptions,
  type ResumeWorkYears,
  standardJobCatalogItems,
} from '@nuanyi/shared-kernel';
import type { JobPostingRecord } from './job-posting.contracts';

const DAY_IN_MS = 24 * 60 * 60 * 1000;

const standardJobCategoryByCode = new Map<string, string>(standardJobCatalogItems.map((item) => [item.code, item.category]));
const standardJobCategoryByName = new Map<string, string>(standardJobCatalogItems.map((item) => [item.name, item.category]));
const validAccessibilityTags = new Set<string>(accessibilityTagOptions);
const educationRank = new Map<ResumeEducation, number>(resumeEducationOptions.map((item, index) => [item, index]));
const workYearsRank = new Map<ResumeWorkYears, number>(resumeWorkYearsOptions.map((item, index) => [item, index]));

export interface PublicJobRecommendationProfile {
  expectedTitle: string;
  expectedCities: string[];
  expectedProvinces: string[];
  highestEducation?: ResumeEducation;
  workYears?: ResumeWorkYears;
  accessibilityTags: AccessibilityTag[];
}

interface RecommendationReasonCandidate extends PublicJobRecommendationReasonDto {
  score: number;
  priority: number;
}

export interface PublicJobRecommendationScoreResult {
  totalScore: number;
  reasons: PublicJobRecommendationReasonDto[];
}

export function normalizeAccessibilityTags(tags: string[] | undefined): AccessibilityTag[] {
  return (tags ?? []).filter((tag): tag is AccessibilityTag => validAccessibilityTags.has(tag));
}

export function scorePublicJobRecommendation(
  job: Pick<
    JobPostingRecord,
    | 'title'
    | 'standardJobCode'
    | 'standardJobName'
    | 'province'
    | 'city'
    | 'experienceRequirement'
    | 'educationRequirement'
    | 'accessibilityTags'
    | 'publishedAt'
  >,
  profile: PublicJobRecommendationProfile | null | undefined,
  now: Date = new Date(),
): PublicJobRecommendationScoreResult {
  if (!profile) {
    return { totalScore: 0, reasons: [] };
  }

  const reasons: RecommendationReasonCandidate[] = [];
  let totalScore = 0;

  const titleScore = getTitleScore(job, profile);
  totalScore += titleScore.score;
  if (titleScore.reason) {
    reasons.push(titleScore.reason);
  }

  const cityScore = getCityScore(job, profile);
  totalScore += cityScore.score;
  if (cityScore.reason) {
    reasons.push(cityScore.reason);
  }

  const experienceScore = getExperienceScore(job, profile);
  totalScore += experienceScore.score;
  if (experienceScore.reason) {
    reasons.push(experienceScore.reason);
  }

  const educationScore = getEducationScore(job, profile);
  totalScore += educationScore.score;
  if (educationScore.reason) {
    reasons.push(educationScore.reason);
  }

  const accessibilityScore = getAccessibilityScore(job, profile);
  totalScore += accessibilityScore.score;
  if (accessibilityScore.reason) {
    reasons.push(accessibilityScore.reason);
  }

  const recencyScore = getRecencyScore(job, now);
  totalScore += recencyScore.score;
  if (recencyScore.reason) {
    reasons.push(recencyScore.reason);
  }

  return {
    totalScore,
    reasons: reasons
      .sort((left, right) => right.score - left.score || left.priority - right.priority || left.code.localeCompare(right.code))
      .slice(0, 2)
      .map(({ code, label }) => ({ code, label })),
  };
}

function getTitleScore(
  job: Pick<JobPostingRecord, 'title' | 'standardJobCode' | 'standardJobName'>,
  profile: PublicJobRecommendationProfile,
) {
  if (job.standardJobName === profile.expectedTitle) {
    return { score: 40, reason: createReason('EXPECTED_JOB_EXACT', 40, 1) };
  }

  const expectedCategory = getStandardJobCategory(undefined, profile.expectedTitle);
  const jobCategory = getStandardJobCategory(job.standardJobCode, job.standardJobName);
  if (expectedCategory && jobCategory && expectedCategory === jobCategory) {
    return { score: 25, reason: createReason('EXPECTED_JOB_CATEGORY', 25, 2) };
  }

  if (matchesKeyword(profile.expectedTitle, job.title) || matchesKeyword(profile.expectedTitle, job.standardJobName)) {
    return { score: 12, reason: createReason('EXPECTED_JOB_KEYWORD', 12, 3) };
  }

  return { score: 0 };
}

function getCityScore(
  job: Pick<JobPostingRecord, 'province' | 'city'>,
  profile: PublicJobRecommendationProfile,
) {
  if (profile.expectedCities.includes(job.city)) {
    return { score: 20, reason: createReason('EXPECTED_CITY_EXACT', 20, 4) };
  }

  if (profile.expectedProvinces.includes(job.province)) {
    return { score: 8, reason: createReason('EXPECTED_CITY_PROVINCE', 8, 5) };
  }

  return { score: 0 };
}

function getExperienceScore(
  job: Pick<JobPostingRecord, 'experienceRequirement'>,
  profile: PublicJobRecommendationProfile,
) {
  if (job.experienceRequirement === '不限') {
    return { score: 6, reason: createReason('EXPERIENCE_OPEN', 6, 7) };
  }

  if (profile.workYears && satisfiesWorkYears(profile.workYears, job.experienceRequirement)) {
    return { score: 10, reason: createReason('EXPERIENCE_MATCH', 10, 6) };
  }

  return { score: 0 };
}

function getEducationScore(
  job: Pick<JobPostingRecord, 'educationRequirement'>,
  profile: PublicJobRecommendationProfile,
) {
  if (job.educationRequirement === '不限') {
    return { score: 6, reason: createReason('EDUCATION_OPEN', 6, 9) };
  }

  if (profile.highestEducation && satisfiesEducation(profile.highestEducation, job.educationRequirement)) {
    return { score: 10, reason: createReason('EDUCATION_MATCH', 10, 8) };
  }

  return { score: 0 };
}

function getAccessibilityScore(
  job: Pick<JobPostingRecord, 'accessibilityTags'>,
  profile: PublicJobRecommendationProfile,
) {
  if (profile.accessibilityTags.length === 0) {
    return { score: 0 };
  }

  const jobTags = new Set(normalizeAccessibilityTags(job.accessibilityTags));
  const matchedCount = profile.accessibilityTags.filter((tag) => jobTags.has(tag)).length;

  if (matchedCount === 0) {
    return { score: 0 };
  }

  if (matchedCount === profile.accessibilityTags.length) {
    return { score: 10, reason: createReason('ACCESSIBILITY_ALL', 10, 10) };
  }

  return { score: 5, reason: createReason('ACCESSIBILITY_PARTIAL', 5, 11) };
}

function getRecencyScore(
  job: Pick<JobPostingRecord, 'publishedAt'>,
  now: Date,
) {
  if (!job.publishedAt) {
    return { score: 0 };
  }

  const publishedAt = Date.parse(job.publishedAt);
  if (Number.isNaN(publishedAt)) {
    return { score: 0 };
  }

  const diffDays = Math.max(0, Math.floor((now.getTime() - publishedAt) / DAY_IN_MS));
  const score = diffDays <= 3
    ? 10
    : diffDays <= 7
      ? 8
      : diffDays <= 14
        ? 5
        : diffDays <= 30
          ? 2
          : 0;

  return score > 0
    ? { score, reason: createReason('RECENTLY_PUBLISHED', score, 12) }
    : { score: 0 };
}

function getStandardJobCategory(code?: string, name?: string) {
  if (code && standardJobCategoryByCode.has(code)) {
    return standardJobCategoryByCode.get(code);
  }

  if (name && standardJobCategoryByName.has(name)) {
    return standardJobCategoryByName.get(name);
  }

  return undefined;
}

function matchesKeyword(expectedTitle: string, field: string | undefined) {
  const normalizedField = field?.trim().toLocaleLowerCase();
  const normalizedTitle = expectedTitle.trim().toLocaleLowerCase();
  return Boolean(normalizedField && normalizedTitle && normalizedField.includes(normalizedTitle));
}

function satisfiesWorkYears(candidate: ResumeWorkYears, requirement: string) {
  const candidateValue = workYearsRank.get(candidate);
  const requirementValue = workYearsRank.get(requirement as ResumeWorkYears);
  return candidateValue !== undefined && requirementValue !== undefined && candidateValue >= requirementValue;
}

function satisfiesEducation(candidate: ResumeEducation, requirement: string) {
  const candidateValue = educationRank.get(candidate);
  const requirementValue = educationRank.get(requirement as ResumeEducation);
  return candidateValue !== undefined && requirementValue !== undefined && candidateValue >= requirementValue;
}

function createReason(
  code: PublicJobRecommendationReasonCode,
  score: number,
  priority: number,
): RecommendationReasonCandidate {
  return {
    code,
    label: recommendationReasonLabels[code],
    score,
    priority,
  };
}

const recommendationReasonLabels: Record<PublicJobRecommendationReasonCode, string> = {
  EXPECTED_JOB_EXACT: '职位与期望岗位一致',
  EXPECTED_JOB_CATEGORY: '岗位类别与期望方向一致',
  EXPECTED_JOB_KEYWORD: '岗位名称命中期望关键词',
  EXPECTED_CITY_EXACT: '工作城市符合期望',
  EXPECTED_CITY_PROVINCE: '工作地点位于期望省份',
  EXPERIENCE_MATCH: '经验要求与个人经历匹配',
  EXPERIENCE_OPEN: '经验要求不限',
  EDUCATION_MATCH: '学历要求与个人经历匹配',
  EDUCATION_OPEN: '学历要求不限',
  ACCESSIBILITY_ALL: '无障碍需求完全匹配',
  ACCESSIBILITY_PARTIAL: '无障碍需求部分匹配',
  RECENTLY_PUBLISHED: '职位最近发布',
};
