import {
  accessibilityTagOptions,
  type AccessibilityTag,
  type JobCatalogRelevanceLevel,
  type PublicJobRecommendationReasonCode,
  type PublicJobRecommendationReasonDto,
  resumeEducationOptions,
  type ResumeEducation,
  resumeWorkYearsOptions,
  type ResumeWorkYears,
} from '@nuanyi/shared-kernel';
import type { JobPostingRecord } from './job-posting.contracts';

const DAY_IN_MS = 24 * 60 * 60 * 1000;
const validAccessibilityTags = new Set<string>(accessibilityTagOptions);
const educationRank = new Map<ResumeEducation, number>(resumeEducationOptions.map((item, index) => [item, index]));
const workYearsRank = new Map<ResumeWorkYears, number>(resumeWorkYearsOptions.map((item, index) => [item, index]));

export const jobCatalogRelevanceRank: Record<JobCatalogRelevanceLevel, number> = {
  exact_leaf: 0,
  title_match: 1,
  same_level_2: 2,
  same_level_1: 3,
  unrelated: 4,
};

export interface PublicJobRecommendationProfile {
  expectedJobCatalogLeafId: string;
  expectedJobCatalogLevel1Name: string;
  expectedJobCatalogLevel2Name: string;
  expectedJobCatalogLeafName: string;
  expectedJobTitle: string;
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
  relevance: JobCatalogRelevanceLevel;
  relevanceRank: number;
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
    | 'jobCatalogLeafId'
    | 'jobCatalogLevel1Name'
    | 'jobCatalogLevel2Name'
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
    return {
      relevance: 'unrelated',
      relevanceRank: jobCatalogRelevanceRank.unrelated,
      totalScore: 0,
      reasons: [],
    };
  }

  const reasons: RecommendationReasonCandidate[] = [];
  const relevance = getJobCatalogRelevance(job, profile);
  if (relevance.reason) {
    reasons.push(relevance.reason);
  }

  let totalScore = 0;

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
    relevance: relevance.level,
    relevanceRank: jobCatalogRelevanceRank[relevance.level],
    totalScore,
    reasons: reasons
      .sort((left, right) => right.score - left.score || left.priority - right.priority || left.code.localeCompare(right.code))
      .slice(0, 2)
      .map(({ code, label }) => ({ code, label })),
  };
}

export function isRelatedJobCatalogRelevanceLevel(level: JobCatalogRelevanceLevel) {
  return level !== 'unrelated';
}

export function getJobCatalogRelevance(
  job: Pick<JobPostingRecord, 'title' | 'jobCatalogLeafId' | 'jobCatalogLevel1Name' | 'jobCatalogLevel2Name'>,
  profile: PublicJobRecommendationProfile,
) {
  const level = getJobCatalogRelevanceLevel(job, profile);
  if (level === 'exact_leaf') {
    return { level: 'exact_leaf' as const, reason: createReason('EXPECTED_JOB_EXACT_LEAF', 100, 1) };
  }
  if (level === 'title_match') {
    return { level: 'title_match' as const, reason: createReason('EXPECTED_JOB_TITLE_MATCH', 95, 2) };
  }
  if (level === 'same_level_2') {
    return { level: 'same_level_2' as const, reason: createReason('EXPECTED_JOB_SAME_LEVEL_2', 90, 3) };
  }
  if (level === 'same_level_1') {
    return { level: 'same_level_1' as const, reason: createReason('EXPECTED_JOB_SAME_LEVEL_1', 80, 4) };
  }
  return { level: 'unrelated' as const };
}

export function getJobCatalogRelevanceLevel(
  job: Pick<JobPostingRecord, 'jobCatalogLeafId' | 'jobCatalogLevel1Name' | 'jobCatalogLevel2Name'> & { title?: string },
  expected: Pick<
    PublicJobRecommendationProfile,
    'expectedJobCatalogLeafId' | 'expectedJobCatalogLevel1Name' | 'expectedJobCatalogLevel2Name'
  > & { expectedJobTitle?: string },
): JobCatalogRelevanceLevel {
  if (job.jobCatalogLeafId === expected.expectedJobCatalogLeafId) return 'exact_leaf';
  if (job.title && expected.expectedJobTitle) {
    const jobTitle = normalizeRecommendationTitle(job.title);
    const expectedTitle = normalizeRecommendationTitle(expected.expectedJobTitle);
    if (jobTitle === expectedTitle || jobTitle.includes(expectedTitle) || expectedTitle.includes(jobTitle)) return 'title_match';
  }
  if (
    job.jobCatalogLevel1Name &&
    job.jobCatalogLevel2Name &&
    job.jobCatalogLevel1Name === expected.expectedJobCatalogLevel1Name &&
    job.jobCatalogLevel2Name === expected.expectedJobCatalogLevel2Name
  ) return 'same_level_2';
  if (job.jobCatalogLevel1Name && job.jobCatalogLevel1Name === expected.expectedJobCatalogLevel1Name) return 'same_level_1';
  return 'unrelated';
}

function normalizeRecommendationTitle(value: string): string {
  return value.replace(/\s+/g, '');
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
  EXPECTED_JOB_EXACT_LEAF: '职位与期望岗位一致',
  EXPECTED_JOB_TITLE_MATCH: '职位名称与期望匹配',
  EXPECTED_JOB_SAME_LEVEL_2: '职位与期望同细分方向',
  EXPECTED_JOB_SAME_LEVEL_1: '职位与期望同大类',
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
