export type {
  CommitMiniappResumeAttachmentUploadRequestDto,
  MiniappResumeDto,
  PrepareMiniappResumeAttachmentUploadRequestDto,
  SaveMiniappResumeRequestDto,
} from '@nuanyi/shared-kernel';
import { BadRequestException } from '@nestjs/common';
import { DEFAULT_COORDINATE_SYSTEM } from '@nuanyi/shared-kernel';
import {
  findStandardJobCatalogItem,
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
      const major = requireExperienceText(item.major);
      const degree = item.degree;
      const startMonth = normalizeMonth(item.startMonth);
      const endMonth = normalizeMonth(item.endMonth);
      if (!resumeEducationOptions.includes(degree)) throw invalidResumeExperienceInput();
      if (endMonth < startMonth) throw invalidResumeExperienceInput();
      return { school, degree, major, startMonth, endMonth };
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
  const title = typeof input.title === 'string' ? input.title.trim() : '';
  const cities = Array.isArray(input.cities)
    ? input.cities.filter((city): city is string => typeof city === 'string').map((city) => city.trim()).filter(Boolean)
    : [];
  const salaryExpectation = typeof input.salaryExpectation === 'string' ? input.salaryExpectation.trim() : undefined;
  const standardJobCode = typeof input.standardJobCode === 'string' ? input.standardJobCode.trim() : undefined;
  const standardJobName = typeof input.standardJobName === 'string' ? input.standardJobName.trim() : undefined;
  const industries = input.industries === undefined
    ? undefined
    : Array.isArray(input.industries)
      ? input.industries.filter((item): item is string => typeof item === 'string').map((item) => item.trim()).filter(Boolean)
      : null;

  if (
    !title ||
    cities.length === 0 ||
    industries === null ||
    (input.standardJobCode !== undefined && !standardJobCode) ||
    (input.standardJobName !== undefined && !standardJobName) ||
    Boolean(standardJobCode) !== Boolean(standardJobName)
  ) {
    throw invalidJobExpectationInput();
  }
  if (salaryExpectation === '') {
    throw invalidJobExpectationInput();
  }
  if (standardJobCode && findStandardJobCatalogItem(standardJobCode)?.name !== standardJobName) {
    throw invalidJobExpectationInput();
  }
  return { title, standardJobCode, standardJobName, cities, salaryExpectation, industries };
}

function invalidJobExpectationInput(): BadRequestException {
  return new BadRequestException({
    success: false,
    error: {
      code: 'MINIAPP_JOB_EXPECTATION_INVALID_INPUT',
      message: '求职期望字段无效',
    },
  });
}

export interface MiniappCurrentJobExpectationProfileDto {
  expectationId: string;
  expectedPosition: string;
  standardJobCode?: string;
  standardJobName?: string;
  expectedCities: string[];
  expectedSalary?: string;
  salaryMode?: 'range' | 'negotiable';
  jobSeekingStatus?: string;
}

export interface SaveMiniappJobExpectationSegmentRequestDto {
  expectedPosition?: string;
  expectedCities?: string[];
  expectedSalary?: string;
  salaryMode?: 'range' | 'negotiable';
  jobSeekingStatus?: string;
}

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

export interface MiniappResumeAttachmentDto extends MiniappResumeAttachmentUploadResultDto {}
