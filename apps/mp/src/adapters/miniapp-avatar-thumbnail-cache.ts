import type { MiniappProfileAvatarDto } from '@nuanyi/shared-kernel';
import { downloadMiniappFile } from './miniapp-file-upload';
import { createMiniappSessionHeader } from './miniapp-session';
import { buildMpRequestURL } from './mp-request';

const AVATAR_THUMBNAIL_CACHE_KEY_PREFIX = 'ny-miniapp-avatar-thumbnail';

function getThumbnailUrl(avatar: MiniappProfileAvatarDto) {
  return avatar.thumbnail128Url ?? avatar.readUrl;
}

function getAvatarThumbnailCacheKey(avatar: MiniappProfileAvatarDto) {
  return `${AVATAR_THUMBNAIL_CACHE_KEY_PREFIX}:${avatar.fileId}:${getThumbnailUrl(avatar)}`;
}

function saveAvatarThumbnail(tempFilePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    uni.saveFile({
      tempFilePath,
      success: ({ savedFilePath }) => resolve(savedFilePath),
      fail: reject,
    });
  });
}

export async function loadMiniappAvatarThumbnail(avatar: MiniappProfileAvatarDto): Promise<string> {
  const cacheKey = getAvatarThumbnailCacheKey(avatar);
  const cachedFilePath = uni.getStorageSync(cacheKey);
  if (typeof cachedFilePath === 'string' && cachedFilePath) {
    return cachedFilePath;
  }

  const tempFilePath = await downloadMiniappFile(
    buildMpRequestURL(getThumbnailUrl(avatar)),
    'protected',
    createMiniappSessionHeader(),
  );
  const savedFilePath = await saveAvatarThumbnail(tempFilePath);
  uni.setStorageSync(cacheKey, savedFilePath);
  return savedFilePath;
}
