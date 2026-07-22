export type {
  CommitMiniappResumeAttachmentUploadRequestDto,
  MiniappResumeDto,
  PrepareMiniappResumeAttachmentUploadRequestDto,
  SaveMiniappResumeRequestDto,
} from '@nuanyi/shared-kernel';
import { BadRequestException } from '@nestjs/common';
import { DEFAULT_COORDINATE_SYSTEM } from '@nuanyi/shared-kernel';
import type { CoordinateSystem, MiniappJobExpectationWriteDto } from '@nuanyi/shared-kernel';
import type {
  CommitMiniappResumeAttachmentUploadRequestDto,
  DevMaterialUploadPreparationDto,
  PrepareMiniappResumeAttachmentUploadRequestDto,
  ResumeAttachmentReadDto,
} from '@nuanyi/shared-kernel';

export type { MiniappJobExpectationsDto, MiniappJobExpectationWriteDto } from '@nuanyi/shared-kernel';
export type SaveMiniappJobExpectationRequestDto = MiniappJobExpectationWriteDto;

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
  const industries = input.industries === undefined
    ? undefined
    : Array.isArray(input.industries)
      ? input.industries.filter((item): item is string => typeof item === 'string').map((item) => item.trim()).filter(Boolean)
      : null;

  if (!title || cities.length === 0 || industries === null) {
    throw invalidJobExpectationInput();
  }
  if (salaryExpectation === '') {
    throw invalidJobExpectationInput();
  }
  return { title, cities, salaryExpectation, industries };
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
