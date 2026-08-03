import { Injectable } from '@nestjs/common';
import {
  AuditType,
  getPublicJobDisabilityLevelUpperBound,
  getPublicJobSalaryRangeBounds,
  JobStatus,
  PublicJobSearchQueryDto,
} from '@nuanyi/shared-kernel';
import {
  JobPostingAuditHistoryEntry,
  JobPostingAuditTask,
  JobPostingRecord,
  JobPostingRepositoryPort,
  PublishedJobPageInput,
  PublicJobViewerLocation,
} from './job-posting.contracts';
import { calculatePublicJobDistanceMeters } from './public-job-distance';
import { jobCatalogRelevanceRank, scorePublicJobRecommendation } from './public-job-recommendation';

@Injectable()
export class JobPostingRepository implements JobPostingRepositoryPort {
  private readonly jobs = new Map<string, JobPostingRecord>();
  private readonly auditTaskIdByJobId = new Map<string, string>();
  private readonly jobIdByAuditTaskId = new Map<string, string>();
  private readonly auditHistories = new Map<string, JobPostingAuditHistoryEntry[]>();
  private jobSequence = 1;
  private groupSequence = 1;
  private auditSequence = 1;

  save(job: Omit<JobPostingRecord, 'jobId' | 'jobGroupId'>): JobPostingRecord {
    const saved: JobPostingRecord = {
      ...job,
      jobId: `job-${this.jobSequence}`,
      jobGroupId: `job-group-${this.groupSequence}`,
    };
    this.jobSequence += 1;
    this.groupSequence += 1;
    this.jobs.set(saved.jobId, saved);
    return saved;
  }

  update(job: JobPostingRecord): JobPostingRecord {
    this.jobs.set(job.jobId, job);
    return job;
  }

  createAuditTask(job: JobPostingRecord): JobPostingRecord {
    const auditTaskId = `job-posting-audit-${this.auditSequence}`;
    this.auditSequence += 1;
    const updated: JobPostingRecord = {
      ...job,
      auditTaskId,
      auditType: AuditType.JobPosting,
    };
    this.jobs.set(updated.jobId, updated);
    this.auditTaskIdByJobId.set(updated.jobId, auditTaskId);
    this.jobIdByAuditTaskId.set(auditTaskId, updated.jobId);
    return updated;
  }

  findById(jobId: string): JobPostingRecord | null {
    return this.jobs.get(jobId) ?? null;
  }

  findByAuditTaskId(auditTaskId: string): JobPostingRecord | null {
    const jobId = this.jobIdByAuditTaskId.get(auditTaskId);

    return jobId ? (this.jobs.get(jobId) ?? null) : null;
  }

  findCurrentByAuditTaskId(auditTaskId: string): JobPostingRecord | null {
    const job = this.findByAuditTaskId(auditTaskId);

    return job?.auditTaskId === auditTaskId ? job : null;
  }

  listByCompany(companyId: string): JobPostingRecord[] {
    return Array.from(this.jobs.values())
      .filter((job) => job.companyId === companyId)
      .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
  }

  listPublished(): JobPostingRecord[] {
    return Array.from(this.jobs.values())
      .filter((job) => job.status === JobStatus.Published)
      .filter((job) => Boolean(job.publishedAt))
      .sort(comparePublicJobPostingRecords);
  }

  listPublishedPage(input: PublishedJobPageInput) {
    const items = input.sort === 'nearby'
      ? this.listPublishedNearby(input)
      : input.sort === 'recommended'
        ? this.listPublishedRecommended(input)
        : this.listPublished().filter((job) => matchesPublicJobSearchQuery(job, input));
    const start = (input.page - 1) * input.pageSize;

    return {
      items: items.slice(start, start + input.pageSize),
      total: items.length,
    };
  }

  listAuditTasks(status?: JobStatus): JobPostingAuditTask[] {
    return Array.from(this.jobs.values())
      .filter((job) => Boolean(job.auditTaskId))
      .filter((job) => !status || job.status === status)
      .map((job) => this.toAuditTask(job))
      .sort((left, right) => right.latestUpdatedAt.localeCompare(left.latestUpdatedAt));
  }

  appendAuditHistory(entry: JobPostingAuditHistoryEntry): void {
    const entries = this.auditHistories.get(entry.auditTaskId) ?? [];
    entries.push(entry);
    this.auditHistories.set(entry.auditTaskId, entries);
  }

  listAuditHistory(auditTaskId: string): JobPostingAuditHistoryEntry[] {
    return [...(this.auditHistories.get(auditTaskId) ?? [])].sort((left, right) =>
      left.time.localeCompare(right.time),
    );
  }

  listAuditHistoryByJobId(jobId: string): JobPostingAuditHistoryEntry[] {
    return Array.from(this.auditHistories.values())
      .flat()
      .filter((entry) => entry.jobId === jobId)
      .sort((left, right) => left.time.localeCompare(right.time));
  }

  delete(jobId: string): void {
    const auditTaskId = this.auditTaskIdByJobId.get(jobId);
    this.jobs.delete(jobId);
    this.auditTaskIdByJobId.delete(jobId);

    if (auditTaskId) {
      this.jobIdByAuditTaskId.delete(auditTaskId);
    }
  }

  private toAuditTask(job: JobPostingRecord): JobPostingAuditTask {
    return {
      auditTaskId: job.auditTaskId ?? '',
      auditType: AuditType.JobPosting,
      jobId: job.jobId,
      jobGroupId: job.jobGroupId,
      companyId: job.companyId,
      companyName: job.companyName,
      title: job.title,
      salaryMode: job.salaryMode,
      salaryRange: job.salaryRange,
      salaryMin: job.salaryMin,
      salaryMax: job.salaryMax,
      salaryMonths: job.salaryMonths,
      status: job.status as JobPostingAuditTask['status'],
      submittedAt: job.submittedAt ?? job.updatedAt,
      latestUpdatedAt: job.latestUpdatedAt,
      reviewedAt: job.reviewedAt,
      rejectReason: job.rejectReason,
    };
  }

  private listPublishedNearby(input: PublishedJobPageInput) {
    if (!input.viewerLocation) {
      throw new Error('Nearby public job search requires viewer location');
    }
    return this.listPublished()
      .filter(hasValidBd09Coordinate)
      .filter((job) => matchesPublicJobSearchQuery(job, input))
      .sort((left, right) => comparePublicNearbyJobPostingRecords(input.viewerLocation!, left, right));
  }

  private listPublishedRecommended(input: PublishedJobPageInput) {
    const filtered = this.listPublished().filter((job) => matchesPublicJobSearchQuery(job, input));
    if (!input.recommendationProfile) {
      return [];
    }

    return filtered.sort((left, right) => comparePublicRecommendedJobPostingRecords(input, left, right));
  }

}

export function comparePublicJobPostingRecords(left: JobPostingRecord, right: JobPostingRecord): number {
  const publishedCompare = (right.publishedAt ?? '').localeCompare(left.publishedAt ?? '');
  if (publishedCompare !== 0) {
    return publishedCompare;
  }

  return left.jobId.localeCompare(right.jobId);
}

function comparePublicNearbyJobPostingRecords(
  viewerLocation: PublicJobViewerLocation,
  left: JobPostingRecord,
  right: JobPostingRecord,
): number {
  const distanceCompare = calculatePublicJobDistanceMeters(viewerLocation, left) - calculatePublicJobDistanceMeters(viewerLocation, right);
  if (distanceCompare !== 0) {
    return distanceCompare;
  }
  const publishedCompare = (right.publishedAt ?? '').localeCompare(left.publishedAt ?? '');
  if (publishedCompare !== 0) {
    return publishedCompare;
  }
  return left.jobId.localeCompare(right.jobId);
}

function comparePublicRecommendedJobPostingRecords(
  input: Pick<PublishedJobPageInput, 'recommendationProfile'>,
  left: JobPostingRecord,
  right: JobPostingRecord,
) {
  const leftRecommendation = scorePublicJobRecommendation(left, input.recommendationProfile);
  const rightRecommendation = scorePublicJobRecommendation(right, input.recommendationProfile);
  const relevanceCompare = jobCatalogRelevanceRank[leftRecommendation.relevance] - jobCatalogRelevanceRank[rightRecommendation.relevance];
  if (relevanceCompare !== 0) {
    return relevanceCompare;
  }

  const leftScore = leftRecommendation.totalScore;
  const rightScore = rightRecommendation.totalScore;
  if (leftScore !== rightScore) {
    return rightScore - leftScore;
  }

  return comparePublicJobPostingRecords(left, right);
}

function matchesPublicJobSearchQuery(job: JobPostingRecord, query: PublishedJobPageInput) {
  const keyword = query.keyword?.toLocaleLowerCase();
  const salaryMatches = !query.salaryRange || matchesSalaryRange(job, query.salaryRange);
  const disabilityLevelMatches = !query.disabilityLevel || matchesDisabilityLevel(job, query.disabilityLevel);

  return (
    (!keyword ||
      job.title.toLocaleLowerCase().includes(keyword) ||
      job.companyName.toLocaleLowerCase().includes(keyword)) &&
    (!query.city || job.city === query.city) &&
    (!query.experienceRequirement || job.experienceRequirement === query.experienceRequirement) &&
    (!query.educationRequirement || job.educationRequirement === query.educationRequirement) &&
    salaryMatches &&
    (!query.companyNature || job.companyNature === query.companyNature) &&
    (!query.companySize || job.companySize === query.companySize) &&
    (!query.disabilityType || job.disabilityType === query.disabilityType) &&
    disabilityLevelMatches &&
    (!query.currentExpectationTitle ||
      job.title.replace(/\s+/g, '').includes(query.currentExpectationTitle.replace(/\s+/g, '')))
  );
}

function hasValidBd09Coordinate(
  job: Pick<JobPostingRecord, 'coordinateSystem' | 'longitude' | 'latitude'>,
) {
  return job.coordinateSystem === 'BD-09' &&
    Number.isFinite(job.longitude) &&
    Number.isFinite(job.latitude) &&
    job.longitude >= -180 &&
    job.longitude <= 180 &&
    job.latitude >= -90 &&
    job.latitude <= 90;
}

function matchesSalaryRange(
  job: Pick<JobPostingRecord, 'salaryMode' | 'salaryMin' | 'salaryMax'>,
  salaryRange: NonNullable<PublicJobSearchQueryDto['salaryRange']>,
): boolean {
  if (job.salaryMode !== 'range' || job.salaryMin == null || job.salaryMax == null) {
    return false;
  }

  const bounds = getPublicJobSalaryRangeBounds(salaryRange);
  return (bounds.max == null || job.salaryMin <= bounds.max) && (bounds.min == null || job.salaryMax >= bounds.min);
}

function matchesDisabilityLevel(
  job: Pick<JobPostingRecord, 'disabilityLevel'>,
  disabilityLevel: NonNullable<PublicJobSearchQueryDto['disabilityLevel']>,
): boolean {
  const jobLevel = parseDisabilityLevel(job.disabilityLevel);
  if (jobLevel == null) {
    return false;
  }

  return jobLevel <= getPublicJobDisabilityLevelUpperBound(disabilityLevel);
}

function parseDisabilityLevel(value: string | undefined): number | null {
  const normalized = value?.trim();
  if (!normalized) {
    return null;
  }

  if (normalized.includes('一级') || normalized.includes('1级')) {
    return 1;
  }
  if (normalized.includes('二级') || normalized.includes('2级')) {
    return 2;
  }
  if (normalized.includes('三级') || normalized.includes('3级')) {
    return 3;
  }
  if (normalized.includes('四级') || normalized.includes('4级')) {
    return 4;
  }

  return null;
}
