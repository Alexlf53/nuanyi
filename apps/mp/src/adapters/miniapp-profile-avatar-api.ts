import type {
  CommitMiniappProfileAvatarUploadRequestDto,
  FileUploadPreparationDto,
  MiniappProfileAvatarDto,
  PrepareMiniappProfileAvatarUploadRequestDto,
} from '@nuanyi/shared-kernel';
import { downloadMiniappFile, uploadMiniappPreparedFile } from './miniapp-file-upload';
import { loadMiniappAvatarThumbnail } from './miniapp-avatar-thumbnail-cache';
import { createMiniappSessionHeader, hasMiniappSession } from './miniapp-session';
import { buildMpRequestURL, mpRequest } from './mp-request';

const MINIAPP_PROFILE_AVATAR_PATH = '/api/v1/miniapp/profile/avatar';
const AVATAR_READ_FAILURE_TOAST_DURATION = 1500;
let avatarReadFailureToastTimer: ReturnType<typeof setTimeout> | undefined;

interface ApiResponse<T> { data?: T; }

function unwrap<T>(response: ApiResponse<T>, title: string): T {
  if (response.data === undefined) throw new Error(title);
  return response.data;
}

function notifyAvatarReadFailure() {
  if (avatarReadFailureToastTimer) {
    return;
  }

  uni.showToast({ title: '头像读取失败，请刷新重试', icon: 'none' });
  avatarReadFailureToastTimer = setTimeout(() => {
    avatarReadFailureToastTimer = undefined;
  }, AVATAR_READ_FAILURE_TOAST_DURATION);
}

async function loadMiniappProfileAvatarImageByUrl(readUrl: string): Promise<string | undefined> {
  try {
    return await downloadMiniappFile(buildMpRequestURL(readUrl), 'protected', createMiniappSessionHeader());
  } catch {
    if (hasMiniappSession()) {
      notifyAvatarReadFailure();
    }
    return undefined;
  }
}

export async function loadMiniappProfileAvatarImage(avatar: MiniappProfileAvatarDto): Promise<string | undefined> {
  try {
    return await loadMiniappAvatarThumbnail(avatar);
  } catch {
    if (hasMiniappSession()) {
      notifyAvatarReadFailure();
    }
    return undefined;
  }
}

export function loadMiniappProfileAvatarOriginalImage(avatar: MiniappProfileAvatarDto) {
  return loadMiniappProfileAvatarImageByUrl(avatar.readUrl);
}

export async function prepareMiniappProfileAvatarUpload(data: PrepareMiniappProfileAvatarUploadRequestDto) {
  const response = await mpRequest<ApiResponse<FileUploadPreparationDto>>({ path: `${MINIAPP_PROFILE_AVATAR_PATH}/prepare`, auth: 'protected', method: 'POST', data, header: createMiniappSessionHeader(), errorTitle: '头像上传准备失败', preserveErrorMessage: true, notifyError: false });
  return unwrap(response, '头像上传准备失败');
}

export async function uploadMiniappProfileAvatar(prepared: FileUploadPreparationDto, filePath: string) {
  await uploadMiniappPreparedFile({ uploadUrl: buildMpRequestURL(prepared.uploadUrl), uploadToken: prepared.uploadToken, headers: prepared.headers, filePath });
}

export async function commitMiniappProfileAvatarUpload(data: CommitMiniappProfileAvatarUploadRequestDto) {
  const response = await mpRequest<ApiResponse<MiniappProfileAvatarDto>>({ path: MINIAPP_PROFILE_AVATAR_PATH, auth: 'protected', method: 'POST', data, header: createMiniappSessionHeader(), errorTitle: '头像登记失败', preserveErrorMessage: true, notifyError: false });
  return unwrap(response, '头像登记失败');
}
