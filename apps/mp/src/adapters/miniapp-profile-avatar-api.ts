import type {
  CommitMiniappProfileAvatarUploadRequestDto,
  FileUploadPreparationDto,
  MiniappProfileAvatarDto,
  PrepareMiniappProfileAvatarUploadRequestDto,
} from '@nuanyi/shared-kernel';
import { downloadMiniappFile, uploadMiniappPreparedFile } from './miniapp-file-upload';
import { createMiniappSessionHeader } from './miniapp-session';
import { buildMpRequestURL, mpRequest } from './mp-request';

const MINIAPP_PROFILE_AVATAR_PATH = '/api/v1/miniapp/profile/avatar';

interface ApiResponse<T> { data?: T; }

function unwrap<T>(response: ApiResponse<T>, title: string): T {
  if (response.data === undefined) throw new Error(title);
  return response.data;
}

export async function loadMiniappProfileAvatarImage(avatar: MiniappProfileAvatarDto) {
  return downloadMiniappFile(buildMpRequestURL(avatar.readUrl), 'protected', createMiniappSessionHeader());
}

export async function prepareMiniappProfileAvatarUpload(data: PrepareMiniappProfileAvatarUploadRequestDto) {
  const response = await mpRequest<ApiResponse<FileUploadPreparationDto>>({ path: `${MINIAPP_PROFILE_AVATAR_PATH}/prepare`, auth: 'protected', method: 'POST', data, header: createMiniappSessionHeader(), errorTitle: '头像上传失败' });
  return unwrap(response, '头像上传准备失败');
}

export async function uploadMiniappProfileAvatar(prepared: FileUploadPreparationDto, filePath: string) {
  await uploadMiniappPreparedFile({ uploadUrl: buildMpRequestURL(prepared.uploadUrl), uploadToken: prepared.uploadToken, headers: prepared.headers, filePath });
}

export async function commitMiniappProfileAvatarUpload(data: CommitMiniappProfileAvatarUploadRequestDto) {
  const response = await mpRequest<ApiResponse<MiniappProfileAvatarDto>>({ path: MINIAPP_PROFILE_AVATAR_PATH, auth: 'protected', method: 'POST', data, header: createMiniappSessionHeader(), errorTitle: '头像上传失败' });
  return unwrap(response, '头像登记失败');
}
