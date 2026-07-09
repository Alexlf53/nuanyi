export type { MiniappResumeDto, SaveMiniappResumeRequestDto } from '@nuanyi/shared-kernel';

export interface CreateMiniappResumeAttachmentRequestDto {
  fileName?: string;
  fileType?: string;
  fileSize?: number;
}

export interface MiniappResumeAttachmentUploadResultDto {
  attachmentId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  uploadedAt: string;
  downloadUrl: string;
}
