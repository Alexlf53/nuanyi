import type {
  CommitMiniappResumeAttachmentUploadRequestDto,
  FileUploadPreparationDto,
  PrepareMiniappResumeAttachmentUploadRequestDto,
  ResumeAttachmentReadDto,
} from '@nuanyi/shared-kernel';
import { uploadMiniappPreparedFile } from './miniapp-file-upload';
import { mapResumeAttachmentViewModel } from './miniapp-resume-mapper';
import { createMiniappSessionHeader } from './miniapp-session';
import { buildMpRequestURL, mpRequest } from './mp-request';

const MINIAPP_RESUME_ATTACHMENTS_PATH = '/api/v1/miniapp/resume/attachments';

interface ApiResponse<T> {
  data?: T;
}

function unwrap<T>(response: ApiResponse<T>, title: string): T {
  if (response.data !== undefined) {
    return response.data;
  }

  throw new Error(title);
}

export async function prepareMiniappResumeAttachmentUpload(data: PrepareMiniappResumeAttachmentUploadRequestDto) {
  const response = await mpRequest<ApiResponse<FileUploadPreparationDto>>({
    path: `${MINIAPP_RESUME_ATTACHMENTS_PATH}/prepare`,
    auth: 'protected',
    method: 'POST',
    data,
    header: createMiniappSessionHeader(),
    errorTitle: '附件上传失败',
    preserveErrorMessage: true,
  });

  return unwrap(response, '附件上传准备失败');
}

export function uploadPreparedMiniappResumeAttachment(
  prepared: FileUploadPreparationDto,
  filePath: string,
  onProgress?: (progress: number) => void,
) {
  return uploadMiniappPreparedFile({
    uploadUrl: buildMpRequestURL(prepared.uploadUrl),
    uploadToken: prepared.uploadToken,
    headers: prepared.headers,
    filePath,
    onProgress,
  });
}

export async function commitMiniappResumeAttachmentUpload(data: CommitMiniappResumeAttachmentUploadRequestDto) {
  const response = await mpRequest<ApiResponse<ResumeAttachmentReadDto>>({
    path: MINIAPP_RESUME_ATTACHMENTS_PATH,
    auth: 'protected',
    method: 'POST',
    data,
    header: createMiniappSessionHeader(),
    errorTitle: '附件上传失败',
    preserveErrorMessage: true,
  });

  return mapResumeAttachmentViewModel(unwrap(response, '附件登记失败'));
}
