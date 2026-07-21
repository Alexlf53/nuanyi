import {
  mapMiniappResumeResponse,
  mapResumeAttachmentViewModel,
  type CreateResumeAttachmentRequestDto,
  type MiniappResumeResponse,
  type ResumeAttachmentViewDto,
  type SaveMiniappResumeRequestDto
} from './miniapp-resume-mapper';
import { downloadMiniappFile, uploadMiniappPreparedFile } from './miniapp-file-upload';
import { createMiniappSessionHeader } from './miniapp-session';
import { buildMpRequestURL, mpRequest } from './mp-request';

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
interface ApiResponse<T> { data?: T; }
interface UploadPreparation { fileId: string; uploadToken: string; uploadUrl: string; headers: Record<string, string>; }
function unwrap<T>(response: ApiResponse<T>, title: string): T { if (response.data !== undefined) return response.data; throw new Error(title); }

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

export async function registerMiniappResumeAttachment(data: CreateResumeAttachmentRequestDto & { uploadToken: string; fileId: string }) {
  const response = await mpRequest<ApiResponse<ResumeAttachmentViewDto>>({
    path: MINIAPP_RESUME_ATTACHMENTS_PATH,
    method: 'POST',
    data,
    header: createMiniappSessionHeader(),
    errorTitle: '附件上传失败', preserveErrorMessage: true,
  });
  return mapResumeAttachmentViewModel(unwrap(response, '附件登记失败'));
}
export async function prepareMiniappResumeAttachmentUpload(data: CreateResumeAttachmentRequestDto) {
  const response = await mpRequest<ApiResponse<UploadPreparation>>({ path: `${MINIAPP_RESUME_ATTACHMENTS_PATH}/prepare`,
    method: 'POST',
    data,
    header: createMiniappSessionHeader(),
    errorTitle: '附件上传失败', preserveErrorMessage: true,
  });
  return unwrap(response, '附件上传准备失败');
}
export function uploadPreparedMiniappResumeAttachment(prepared: UploadPreparation, filePath: string, onProgress?: (progress: number) => void) { return uploadMiniappPreparedFile({ uploadUrl: buildMpRequestURL(prepared.uploadUrl), uploadToken: prepared.uploadToken, headers: prepared.headers, filePath, onProgress }); }
export async function listMiniappResumeAttachments() { const response = await mpRequest<ApiResponse<ResumeAttachmentViewDto[]>>({ path: MINIAPP_RESUME_ATTACHMENTS_PATH, header: createMiniappSessionHeader(), errorTitle: '附件列表加载失败', preserveErrorMessage: true }); return unwrap(response, '附件列表加载失败').map(mapResumeAttachmentViewModel); }
export async function deleteMiniappResumeAttachment(id: string) { await mpRequest<ApiResponse<{ deleted: true }>>({ path: `${MINIAPP_RESUME_ATTACHMENTS_PATH}/${encodeURIComponent(id)}`, method: 'DELETE', header: createMiniappSessionHeader(), errorTitle: '附件删除失败', preserveErrorMessage: true }); }
export async function downloadMiniappResumeAttachment(id: string) { const response = await mpRequest<ApiResponse<{ downloadUrl: string }>>({ path: `${MINIAPP_RESUME_ATTACHMENTS_PATH}/${encodeURIComponent(id)}/download`, header: createMiniappSessionHeader(), errorTitle: '附件下载失败', preserveErrorMessage: true }); return downloadMiniappFile(buildMpRequestURL(unwrap(response, '附件下载失败').downloadUrl), createMiniappSessionHeader()); }
