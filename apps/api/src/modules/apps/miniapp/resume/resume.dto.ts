export type { MiniappResumeDto, SaveMiniappResumeRequestDto } from '@nuanyi/shared-kernel';
import type { ResumeJobExpectationDto } from '@nuanyi/shared-kernel';

export interface MiniappJobExpectationsDto {
  items: Array<ResumeJobExpectationDto & { isCurrent: boolean }>;
}

export interface SaveMiniappJobExpectationRequestDto {
  title: string;
  cities: string[];
  salaryExpectation?: string;
  industries?: string[];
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
}

export interface MiniappAddressProfileDto extends MiniappAddressDto {
  province?: string;
  city?: string;
  district?: string;
  detailAddress?: string;
}

export interface CreateMiniappResumeAttachmentRequestDto {
  fileName?: string;
  fileType?: string;
  fileSize?: number;
}

export interface PrepareMiniappResumeAttachmentUploadResultDto {
  mode: 'dev';
  fileId: string;
  fileName: string;
  fileUrl: string;
  mimeType?: string;
  fileSize?: number;
  uploadToken: string;
  uploadMethod: 'POST';
  uploadUrl: string;
  expiresAt: string;
  headers: Record<string, string>;
  maxFileSizeBytes: number;
  allowedMimeTypes: string[];
  note: string;
}

export interface MiniappResumeAttachmentUploadResultDto {
  attachmentId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  uploadedAt: string;
  downloadUrl: string;
}
