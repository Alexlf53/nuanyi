import type {
  EnterpriseJobAction,
  EnterpriseJobDraftInput,
  EnterpriseJobRecord,
  EnterpriseJobSalaryMode,
  EnterpriseJobSalaryRange,
} from './job-contract';
import type { EnterpriseJobPostingStatusCountsDto } from '@nuanyi/shared-kernel';
import { enterpriseJobDefaultSalaryMonths } from './job-contract';

export type EnterpriseJobApiStatus = 'draft' | 'pending_audit' | 'audit_rejected' | 'approved' | 'published' | 'offline';
export type EnterpriseJobApiSalaryMode = 'range' | 'negotiable';

export interface EnterpriseJobApiRecord {
  jobId?: string;
  id?: string;
  title?: string;
  jobCatalogLeafId?: string;
  standardJobCode?: string;
  standardJobName?: string;
  city?: string;
  salaryMode?: EnterpriseJobApiSalaryMode;
  salaryText?: string;
  salaryRange?: Partial<EnterpriseJobSalaryRange>;
  salaryNegotiable?: boolean;
  salaryMin?: number;
  salaryMax?: number;
  experienceRequirement?: string;
  educationRequirement?: string;
  accessibilityTags?: string[];
  province?: string;
  district?: string;
  workAddress?: string;
  address?: string;
  description?: string;
  applications?: number;
  applicationCount?: number;
  status?: EnterpriseJobApiStatus;
  jobStatus?: EnterpriseJobApiStatus;
  updatedAt?: string;
  rejectReason?: string;
}

export interface EnterpriseJobApiListData {
  items?: EnterpriseJobApiRecord[];
  pagination?: { totalItems?: number; page?: number; pageSize?: number };
  statusCounts?: EnterpriseJobPostingStatusCountsDto;
}

export interface EnterpriseJobApiDraftInput {
  jobId?: string;
  title: string;
  jobCatalogLeafId?: string;
  city: string;
  salaryMode: EnterpriseJobApiSalaryMode;
  salaryRange?: EnterpriseJobSalaryRange;
  salaryMin?: number | null;
  salaryMax?: number | null;
  salaryText?: string;
  experienceRequirement?: string;
  educationRequirement?: string;
  accessibilityTags?: string[];
  province?: string;
  district?: string;
  workAddress: string;
  description: string;
}

export function mapEnterpriseJobDraftInputForTypecheck(input: EnterpriseJobDraftInput): EnterpriseJobApiDraftInput {
  return toEnterpriseJobApiDraftInput(input);
}

export function resolveEnterpriseJobSalaryMode(
  input: Pick<EnterpriseJobDraftInput, 'salaryMode' | 'salaryNegotiable'>,
): EnterpriseJobSalaryMode {
  if (input.salaryMode) {
    return input.salaryMode;
  }

  return input.salaryNegotiable ? 'negotiable' : 'range';
}

export function normalizeEnterpriseJobSalaryRange(input: {
  salaryRange?: Partial<EnterpriseJobSalaryRange>;
  salaryMin?: number | null;
  salaryMax?: number | null;
  salaryMode?: EnterpriseJobSalaryMode;
  salaryNegotiable?: boolean;
}): EnterpriseJobSalaryRange | undefined {
  const salaryMode = resolveEnterpriseJobSalaryMode(input);
  if (salaryMode === 'negotiable') {
    return undefined;
  }

  if (
    typeof input.salaryRange?.min === 'number'
    && typeof input.salaryRange.max === 'number'
    && typeof input.salaryRange.months === 'number'
  ) {
    return {
      min: input.salaryRange.min,
      max: input.salaryRange.max,
      months: input.salaryRange.months,
    };
  }

  if (typeof input.salaryMin === 'number' && typeof input.salaryMax === 'number') {
    return {
      min: input.salaryMin,
      max: input.salaryMax,
      months: enterpriseJobDefaultSalaryMonths,
    };
  }

  return undefined;
}

export function toEnterpriseJobApiDraftInput(input: EnterpriseJobDraftInput): EnterpriseJobApiDraftInput {
  const salaryMode = resolveEnterpriseJobSalaryMode(input);
  const salaryRange = normalizeEnterpriseJobSalaryRange(input);
  const salaryText = salaryMode === 'negotiable'
    ? '面议'
    : formatEnterpriseJobSalaryText(salaryRange?.min, salaryRange?.max, salaryRange?.months, input.salaryText?.trim());
  if (!input.title?.trim() || !input.city?.trim() || !input.workAddress?.trim() || !input.description?.trim()) {
    throw new Error('请先补齐职位标题、城市、工作地址和职位详情');
  }
  if (!input.jobCatalogLeafId && !input.jobId) {
    throw new Error('请选择三级职位名称');
  }
  if (salaryMode === 'range' && !salaryRange) {
    throw new Error('请填写职位薪资范围');
  }

  return {
    jobId: input.jobId,
    title: input.title.trim(),
    jobCatalogLeafId: input.jobCatalogLeafId,
    city: input.city.trim(),
    salaryMode,
    salaryRange: salaryMode === 'range' ? salaryRange : undefined,
    salaryText,
    experienceRequirement: input.experienceRequirement,
    educationRequirement: input.educationRequirement,
    accessibilityTags: input.accessibilityTags,
    province: input.province,
    district: input.district,
    workAddress: input.workAddress.trim(),
    description: input.description.trim(),
  };
}

export function fromEnterpriseJobApiRecord(record: EnterpriseJobApiRecord): EnterpriseJobRecord {
  const jobId = record.jobId ?? record.id;
  if (!jobId) {
    throw new Error('职位接口缺少 jobId');
  }

  const status = record.status ?? record.jobStatus ?? 'draft';
  const salaryMode = record.salaryMode ?? (record.salaryNegotiable ? 'negotiable' : 'range');
  const salaryRange = normalizeEnterpriseJobSalaryRange({
    salaryMode,
    salaryRange: record.salaryRange,
    salaryMin: record.salaryMin,
    salaryMax: record.salaryMax,
  });
  const salaryText = salaryMode === 'negotiable'
    ? '面议'
    : formatEnterpriseJobSalaryText(salaryRange?.min, salaryRange?.max, salaryRange?.months, record.salaryText);

  return normalizeEnterpriseJobActions({
    jobId,
    title: record.title ?? '未命名职位',
    jobCatalogLeafId: record.jobCatalogLeafId,
    standardJobCode: record.standardJobCode,
    standardJobName: record.standardJobName,
    province: record.province,
    city: record.city ?? '待填写',
    district: record.district,
    salaryText,
    salaryMode,
    salaryRange,
    salaryNegotiable: salaryMode === 'negotiable',
    salaryMin: salaryRange?.min,
    salaryMax: salaryRange?.max,
    workAddress: record.workAddress ?? record.address ?? '待填写工作地址',
    description: record.description ?? '待补充职位详情。',
    experienceRequirement: record.experienceRequirement,
    educationRequirement: record.educationRequirement,
    accessibilityTags: record.accessibilityTags ?? [],
    applications: record.applications ?? record.applicationCount ?? 0,
    ...fromEnterpriseJobApiStatus(status),
    updatedAt: formatEnterpriseJobTime(record.updatedAt),
    availableActions: ['view'],
    rejectReason: record.rejectReason,
  });
}

export function canDeleteEnterpriseJobRecord(
  job: Pick<EnterpriseJobRecord, 'auditStatus' | 'publishStatus'>,
): boolean {
  return job.auditStatus === 'draft' || job.auditStatus === 'rejected' || job.publishStatus === 'offline';
}

export function normalizeEnterpriseJobActions(job: EnterpriseJobRecord): EnterpriseJobRecord {
  const actions: EnterpriseJobAction[] = ['view'];

  if (job.auditStatus !== 'platform_pending' && job.publishStatus !== 'published') {
    actions.push('edit');
  }
  if (job.auditStatus === 'draft' || job.auditStatus === 'rejected') {
    actions.push('submit_for_review');
  }
  if (canDeleteEnterpriseJobRecord(job)) {
    actions.push('delete');
  }
  if (job.auditStatus === 'approved' && job.publishStatus !== 'published') {
    actions.push('publish');
  }
  if (job.publishStatus === 'published') {
    actions.push('unpublish');
  }

  return {
    ...job,
    availableActions: actions,
  };
}

export function formatEnterpriseJobSalaryText(
  salaryMin: number | undefined,
  salaryMax: number | undefined,
  salaryMonths = enterpriseJobDefaultSalaryMonths,
  fallbackText?: string,
): string {
  if (typeof salaryMin !== 'number' || typeof salaryMax !== 'number') {
    return fallbackText ?? '面议';
  }

  return `${salaryMin} - ${salaryMax} 元/月 · ${salaryMonths}薪`;
}

export function formatEnterpriseJobTime(value: string | undefined): string {
  if (!value) {
    return formatCurrentJobTime();
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  const pad = (part: number) => String(part).padStart(2, '0');
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
  ].join('-') + ` ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function fromEnterpriseJobApiStatus(
  status: EnterpriseJobApiStatus,
): Pick<EnterpriseJobRecord, 'auditStatus' | 'publishStatus'> {
  const statusMap: Record<EnterpriseJobApiStatus, Pick<EnterpriseJobRecord, 'auditStatus' | 'publishStatus'>> = {
    draft: { auditStatus: 'draft', publishStatus: 'not_published' },
    pending_audit: { auditStatus: 'platform_pending', publishStatus: 'not_published' },
    audit_rejected: { auditStatus: 'rejected', publishStatus: 'not_published' },
    approved: { auditStatus: 'approved', publishStatus: 'not_published' },
    published: { auditStatus: 'approved', publishStatus: 'published' },
    offline: { auditStatus: 'approved', publishStatus: 'offline' },
  };

  return statusMap[status];
}

function formatCurrentJobTime(): string {
  const date = new Date();
  const pad = (part: number) => String(part).padStart(2, '0');
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
  ].join('-') + ` ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}
