export type {
  CommitMiniappResumeAttachmentUploadRequestDto,
  MiniappResumeDto,
  PrepareMiniappResumeAttachmentUploadRequestDto,
  SaveMiniappResumeRequestDto,
} from '@nuanyi/shared-kernel';
import { BadRequestException } from '@nestjs/common';
import { DEFAULT_COORDINATE_SYSTEM } from '@nuanyi/shared-kernel';
import {
  resumeEducationOptions,
  type CoordinateSystem,
  type MiniappJobExpectationWriteDto,
  type SaveMiniappResumeRequestDto,
} from '@nuanyi/shared-kernel';
import type {
  CommitMiniappResumeAttachmentUploadRequestDto,
  DevMaterialUploadPreparationDto,
  PrepareMiniappResumeAttachmentUploadRequestDto,
  ResumeAttachmentReadDto,
} from '@nuanyi/shared-kernel';

export type { MiniappJobExpectationsDto, MiniappJobExpectationWriteDto } from '@nuanyi/shared-kernel';
export type SaveMiniappJobExpectationRequestDto = MiniappJobExpectationWriteDto;

export function normalizeMiniappResumeExperienceInput(body: SaveMiniappResumeRequestDto): SaveMiniappResumeRequestDto {
  if (body.educationExperiences !== undefined) {
    if (!Array.isArray(body.educationExperiences)) throw invalidResumeExperienceInput();
    body.educationExperiences = body.educationExperiences.map((item) => {
      const school = requireExperienceText(item.school);
      const degree = item.degree;
      const startMonth = normalizeMonth(item.startMonth);
      const endMonth = normalizeMonth(item.endMonth);
      if (!resumeEducationOptions.includes(degree)) throw invalidResumeExperienceInput();
      if (endMonth < startMonth) throw invalidResumeExperienceInput();
      if (degree === '高中') {
        const major = normalizeOptionalExperienceText(item.major);
        return { school, degree, ...(major === undefined ? {} : { major }), startMonth, endMonth };
      }
      return { school, degree, major: requireExperienceText(item.major), startMonth, endMonth };
    });
  }
  if (body.workExperiences !== undefined) {
    if (!Array.isArray(body.workExperiences)) throw invalidResumeExperienceInput();
    body.workExperiences = body.workExperiences.map((item) => {
      const company = requireExperienceText(item.company);
      const title = requireExperienceText(item.title);
      const description = requireExperienceText(item.description);
      const startMonth = normalizeMonth(item.startMonth);
      if (typeof item.isCurrent !== 'boolean') throw invalidResumeExperienceInput();
      const performance = item.performance === undefined ? undefined : requireExperienceText(item.performance);
      if (item.isCurrent) {
        if (item.endMonth !== undefined && item.endMonth !== null) throw invalidResumeExperienceInput();
        return { company, title, description, performance, startMonth, endMonth: null, isCurrent: true };
      }
      const endMonth = normalizeMonth(item.endMonth);
      if (endMonth < startMonth) throw invalidResumeExperienceInput();
      return { company, title, description, performance, startMonth, endMonth, isCurrent: false };
    });
  }
  return body;
}

function requireExperienceText(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) throw invalidResumeExperienceInput();
  return value.trim();
}

function normalizeOptionalExperienceText(value: unknown): string | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'string') throw invalidResumeExperienceInput();
  return value.trim() || undefined;
}

function normalizeMonth(value: unknown): string {
  if (typeof value !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) throw invalidResumeExperienceInput();
  return value;
}

function invalidResumeExperienceInput(): BadRequestException {
  return new BadRequestException({ success: false, error: { code: 'MINIAPP_RESUME_EXPERIENCE_INVALID_INPUT', message: '教育或工作经历字段无效' } });
}

export function parseMiniappJobExpectationWriteDto(body: unknown): MiniappJobExpectationWriteDto {
  if (!body || typeof body !== 'object') {
    throw invalidJobExpectationInput();
  }
  const input = body as Record<string, unknown>;
  const jobCatalogLeafId = readText(input.jobCatalogLeafId);
  const provinceCode = readText(input.provinceCode);
  const provinceName = readText(input.provinceName);
  const cityCode = readText(input.cityCode);
  const cityName = readText(input.cityName);
  const salaryMin = input.salaryMin;
  const salaryMax = input.salaryMax;
  const industries = input.industries === undefined ? undefined : Array.isArray(input.industries) && input.industries.every((item) => typeof item === 'string' && item.trim()) ? input.industries.map((item) => item.trim()) : null;
  if (!jobCatalogLeafId || !provinceCode || !provinceName || !cityCode || !cityName || industries === null || !isMoney(salaryMin) || !isMoney(salaryMax) || salaryMin >= salaryMax) {
    throw invalidJobExpectationInput();
  }
  return { jobCatalogLeafId, provinceCode, provinceName, cityCode, cityName, salaryMin, salaryMax, industries };
}

function readText(value: unknown): string | undefined { return typeof value === 'string' && value.trim() ? value.trim() : undefined; }
function isMoney(value: unknown): value is number { return typeof value === 'number' && Number.isFinite(value) && value >= 0 && Math.round(value * 100) === value * 100; }

function invalidJobExpectationInput(): BadRequestException {
  return new BadRequestException({
    success: false,
    error: {
      code: 'MINIAPP_JOB_EXPECTATION_INVALID_INPUT',
      message: '求职期望字段无效',
    },
  });
}

export interface MiniappCurrentJobExpectationProfileDto extends MiniappJobExpectationWriteDto {
  expectationId: string;
  standardJobName: string;
}

export type SaveMiniappJobExpectationSegmentRequestDto = MiniappJobExpectationWriteDto;

export interface MiniappAddressDto {
  address: string;
  longitude: number;
  latitude: number;
  coordinateSystem?: CoordinateSystem;
}

export type MiniappAddressReadDto = MiniappAddressDto | null;

export interface MiniappAddressProfileDto extends MiniappAddressDto {
  province?: string;
  city?: string;
  district?: string;
  detailAddress?: string;
}

export type MiniappAddressProfileReadDto = MiniappAddressProfileDto | null;

export function normalizeCoordinateSystem(value: CoordinateSystem | undefined): CoordinateSystem {
  if (value === undefined || value === DEFAULT_COORDINATE_SYSTEM) {
    return DEFAULT_COORDINATE_SYSTEM;
  }
  throw new BadRequestException('坐标系统无效');
}

export type CreateMiniappResumeAttachmentRequestDto = CommitMiniappResumeAttachmentUploadRequestDto;
export type PrepareMiniappResumeAttachmentRequestDto = PrepareMiniappResumeAttachmentUploadRequestDto;

export interface PrepareMiniappResumeAttachmentUploadResultDto extends DevMaterialUploadPreparationDto {
  allowedMimeTypes: string[];
}

export interface MiniappResumeAttachmentUploadResultDto extends ResumeAttachmentReadDto {
  downloadUrl: string;
}

export type MiniappResumeAttachmentDto = MiniappResumeAttachmentUploadResultDto;
