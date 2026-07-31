import {
  AuditType,
  DEFAULT_COORDINATE_SYSTEM,
  JOB_SALARY_MONTHS_DEFAULT,
  JobStatus,
  type AccessibilityTag,
  type CoordinateSystem,
  type JobSalaryMode,
} from '@nuanyi/shared-kernel';
import { JobPostingRecord } from './job-posting.contracts';

type DecimalLike = { toString(): string };

export interface PrismaJobRowLike {
  id: string;
  jobGroupId: string;
  companyId: string;
  companyName: string;
  publisherAccountId: string | null;
  title: string;
  jobCatalogLeafId: string | null;
  jobCatalogLevel1Name?: string | null;
  jobCatalogLevel2Name?: string | null;
  standardJobCode: string | null;
  standardJobName: string | null;
  salaryMode: string;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryMonths: number | null;
  headcount: number;
  experienceRequirement: string;
  educationRequirement: string;
  disabilityType: string | null;
  disabilityLevel: string | null;
  tags: unknown;
  accessibilityTags: unknown;
  description: string;
  workTime: string | null;
  benefits: unknown;
  province: string;
  city: string;
  district: string | null;
  address: string;
  latitude: DecimalLike | number | string;
  longitude: DecimalLike | number | string;
  coordinateSystem: string;
  status: string;
  rejectReason: string | null;
  submittedAt: Date | null;
  reviewedAt: Date | null;
  publishedAt: Date | null;
  offlineAt: Date | null;
  currentAuditTaskId: string | null;
  latestUpdatedAt: Date;
  deletedAt?: Date | null;
  archivedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export type PrismaJobCreateData = Omit<PrismaJobRowLike, 'id' | 'jobCatalogLevel1Name' | 'jobCatalogLevel2Name'>;

export function createJobPrismaData(job: Omit<JobPostingRecord, 'jobId'> & { jobId?: string }): PrismaJobCreateData {
  return {
    jobGroupId: job.jobGroupId,
    companyId: job.companyId,
    companyName: job.companyName,
    publisherAccountId: job.publisherAccountId ?? null,
    title: job.title,
    jobCatalogLeafId: job.jobCatalogLeafId ?? null,
    standardJobCode: job.standardJobCode ?? null,
    standardJobName: job.standardJobName ?? null,
    salaryMode: job.salaryMode,
    salaryMin: job.salaryMode === 'negotiable' ? null : job.salaryMin ?? null,
    salaryMax: job.salaryMode === 'negotiable' ? null : job.salaryMax ?? null,
    salaryMonths: job.salaryMode === 'negotiable'
      ? null
      : job.salaryMonths ?? job.salaryRange?.months ?? JOB_SALARY_MONTHS_DEFAULT,
    headcount: job.headcount,
    experienceRequirement: job.experienceRequirement,
    educationRequirement: job.educationRequirement,
    disabilityType: job.disabilityType ?? null,
    disabilityLevel: job.disabilityLevel ?? null,
    tags: job.tags ?? [],
    accessibilityTags: job.accessibilityTags ?? [],
    description: job.description,
    workTime: job.workTime ?? null,
    benefits: job.benefits ?? [],
    province: job.province,
    city: job.city,
    district: job.district ?? null,
    address: job.address,
    latitude: job.latitude,
    longitude: job.longitude,
    coordinateSystem: job.coordinateSystem ?? 'BD-09',
    status: job.status,
    rejectReason: job.rejectReason ?? null,
    submittedAt: toDateOrNull(job.submittedAt),
    reviewedAt: toDateOrNull(job.reviewedAt),
    publishedAt: toDateOrNull(job.publishedAt),
    offlineAt: toDateOrNull(job.offlineAt),
    currentAuditTaskId: job.auditTaskId ?? null,
    latestUpdatedAt: toRequiredDate(job.latestUpdatedAt),
    deletedAt: null,
    archivedAt: null,
    createdAt: toRequiredDate(job.createdAt),
    updatedAt: toRequiredDate(job.updatedAt),
  };
}

export function mapPrismaJobRowToJobPostingRecord(row: PrismaJobRowLike): JobPostingRecord {
  const salaryMode = normalizeSalaryMode(row.salaryMode);
  const salaryMin = salaryMode === 'negotiable' ? null : row.salaryMin;
  const salaryMax = salaryMode === 'negotiable' ? null : row.salaryMax;
  const salaryMonths = salaryMode === 'negotiable' ? null : row.salaryMonths ?? JOB_SALARY_MONTHS_DEFAULT;

  return {
    jobId: row.id,
    jobGroupId: row.jobGroupId,
    companyId: row.companyId,
    companyName: row.companyName,
    publisherAccountId: row.publisherAccountId ?? undefined,
    title: row.title,
    jobCatalogLeafId: row.jobCatalogLeafId ?? undefined,
    jobCatalogLevel1Name: row.jobCatalogLevel1Name ?? undefined,
    jobCatalogLevel2Name: row.jobCatalogLevel2Name ?? undefined,
    standardJobCode: row.standardJobCode ?? undefined,
    standardJobName: row.standardJobName ?? undefined,
    salaryMode,
    salaryRange: salaryMode === 'negotiable' ? null : buildSalaryRange(salaryMin, salaryMax, salaryMonths),
    salaryMin,
    salaryMax,
    salaryMonths,
    headcount: row.headcount,
    experienceRequirement: row.experienceRequirement,
    educationRequirement: row.educationRequirement,
    disabilityType: row.disabilityType ?? undefined,
    disabilityLevel: row.disabilityLevel ?? undefined,
    tags: normalizeStringArray(row.tags),
    accessibilityTags: normalizeAccessibilityTags(row.accessibilityTags),
    description: row.description,
    workTime: row.workTime ?? undefined,
    benefits: normalizeStringArray(row.benefits),
    province: row.province,
    city: row.city,
    district: row.district ?? undefined,
    address: row.address,
    latitude: decimalToNumber(row.latitude),
    longitude: decimalToNumber(row.longitude),
    coordinateSystem: normalizeCoordinateSystem(row.coordinateSystem),
    status: row.status as JobStatus,
    rejectReason: row.rejectReason,
    auditTaskId: row.currentAuditTaskId ?? undefined,
    auditType: row.currentAuditTaskId ? AuditType.JobPosting : undefined,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    submittedAt: row.submittedAt?.toISOString(),
    reviewedAt: row.reviewedAt?.toISOString(),
    publishedAt: row.publishedAt?.toISOString(),
    offlineAt: row.offlineAt?.toISOString(),
    latestUpdatedAt: row.latestUpdatedAt.toISOString(),
  };
}

function buildSalaryRange(
  salaryMin: number | null,
  salaryMax: number | null,
  salaryMonths: number | null,
) {
  return typeof salaryMin === 'number' && typeof salaryMax === 'number' && typeof salaryMonths === 'number'
    ? { min: salaryMin, max: salaryMax, months: salaryMonths }
    : null;
}

export function isVisiblePrismaJobRow(row: Pick<PrismaJobRowLike, 'deletedAt' | 'archivedAt'>): boolean {
  return !row.deletedAt && !row.archivedAt;
}

function normalizeSalaryMode(value: string): JobSalaryMode {
  return value === 'negotiable' ? 'negotiable' : 'range';
}

function normalizeStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function normalizeAccessibilityTags(value: unknown): AccessibilityTag[] {
  return Array.isArray(value) ? value.filter((item): item is AccessibilityTag => typeof item === 'string') : [];
}

function decimalToNumber(value: DecimalLike | number | string): number {
  return typeof value === 'number' ? value : Number(value.toString());
}

function normalizeCoordinateSystem(value: string): CoordinateSystem {
  if (value === DEFAULT_COORDINATE_SYSTEM) {
    return DEFAULT_COORDINATE_SYSTEM;
  }
  throw new Error(`未知职位坐标系统: ${value}`);
}

function toDateOrNull(value: string | undefined): Date | null {
  return value ? new Date(value) : null;
}

function toRequiredDate(value: string): Date {
  return new Date(value);
}
