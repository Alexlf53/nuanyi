import type { ResumeAttachmentReadDto } from '@nuanyi/shared-kernel';
import { mapResumeAttachmentViewModel } from './miniapp-resume-mapper';
import { downloadMiniappFile } from './miniapp-file-upload';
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

export async function listMiniappResumeAttachments() {
  const response = await mpRequest<ApiResponse<ResumeAttachmentReadDto[]>>({
    path: MINIAPP_RESUME_ATTACHMENTS_PATH,
    auth: 'protected',
    header: createMiniappSessionHeader(),
    errorTitle: '附件列表加载失败',
    preserveErrorMessage: true,
  });

  return unwrap(response, '附件列表加载失败').map(mapResumeAttachmentViewModel);
}

export async function deleteMiniappResumeAttachment(id: string) {
  await mpRequest<ApiResponse<{ deleted: true }>>({
    path: `${MINIAPP_RESUME_ATTACHMENTS_PATH}/${encodeURIComponent(id)}`,
    auth: 'protected',
    method: 'DELETE',
    header: createMiniappSessionHeader(),
    errorTitle: '附件删除失败',
    preserveErrorMessage: true,
  });
}

export async function downloadMiniappResumeAttachment(id: string) {
  const response = await mpRequest<ApiResponse<{ downloadUrl: string }>>({
    path: `${MINIAPP_RESUME_ATTACHMENTS_PATH}/${encodeURIComponent(id)}/download`,
    auth: 'protected',
    header: createMiniappSessionHeader(),
    errorTitle: '附件下载失败',
    preserveErrorMessage: true,
  });

  return downloadMiniappFile(
    buildMpRequestURL(unwrap(response, '附件下载失败').downloadUrl),
    'protected',
    createMiniappSessionHeader(),
  );
}
