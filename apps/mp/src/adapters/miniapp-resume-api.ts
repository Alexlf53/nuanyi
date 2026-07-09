import {
  mapMiniappResumeResponse,
  mapResumeAttachmentViewModel,
  type CreateResumeAttachmentRequestDto,
  type MiniappResumeResponse,
  type ResumeAttachmentViewDto,
  type SaveMiniappResumeRequestDto
} from './miniapp-resume-mapper';
import { mapMiniappFileUploadResult, type MiniappFileUploadResult } from './miniapp-file-upload';
import { createMiniappSessionHeader } from './miniapp-session';
import { mpRequest } from './mp-request';

export {
  createResumeEditForm,
  mapMiniappResumeResponse,
  mapResumeEditFormToSaveRequest,
  type CreateResumeAttachmentRequestDto,
  type MiniappResumeDto,
  type MiniappResumeResponse,
  type SaveMiniappResumeRequestDto
} from './miniapp-resume-mapper';

const MINIAPP_RESUME_CURRENT_PATH = '/api/v1/miniapp/resume/current';
const MINIAPP_RESUME_ATTACHMENTS_PATH = '/api/v1/miniapp/resume/attachments';

export async function fetchMiniappCurrentResume() {
  const response = await mpRequest<MiniappResumeResponse>({
    path: MINIAPP_RESUME_CURRENT_PATH,
    header: createMiniappSessionHeader(),
    errorTitle: '简历加载失败'
  });

  return mapMiniappResumeResponse(response);
}

export async function saveMiniappCurrentResume(data: SaveMiniappResumeRequestDto) {
  const response = await mpRequest<MiniappResumeResponse>({
    path: MINIAPP_RESUME_CURRENT_PATH,
    method: 'PUT',
    data,
    header: createMiniappSessionHeader(),
    errorTitle: '简历保存失败'
  });

  return mapMiniappResumeResponse(response);
}

export async function createMiniappResumeAttachment(data: CreateResumeAttachmentRequestDto) {
  const response = await mpRequest<ResumeAttachmentViewDto>({
    path: MINIAPP_RESUME_ATTACHMENTS_PATH,
    method: 'POST',
    data,
    header: createMiniappSessionHeader(),
    errorTitle: '附件上传失败'
  });

  return mapResumeAttachmentViewModel(response);
}

export async function createMiniappResumeAttachmentUpload(data: CreateResumeAttachmentRequestDto): Promise<MiniappFileUploadResult> {
  const response = await mpRequest<ResumeAttachmentViewDto>({
    path: MINIAPP_RESUME_ATTACHMENTS_PATH,
    method: 'POST',
    data,
    header: createMiniappSessionHeader(),
    errorTitle: '附件上传失败'
  });

  return mapMiniappFileUploadResult({
    fileId: response.attachmentId,
    fileName: response.fileName,
    fileUrl: response.downloadUrl ?? '',
    mimeType: response.fileType,
    fileSize: response.fileSize,
    uploadUrl: '',
    uploadToken: ''
  });
}
