import { downloadMiniappFile } from './miniapp-file-upload';
import { buildMpRequestURL } from './mp-request';

const MATERIAL_THUMBNAIL_CACHE_KEY_PREFIX = 'ny-miniapp-disability-material-thumbnail';
const MATERIAL_ORIGINAL_CACHE_KEY_PREFIX = 'ny-miniapp-disability-material-original';

interface MiniappMaterialAccessRequest {
  url: string;
  header: Record<string, string>;
}

function saveMaterialFile(tempFilePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    uni.saveFile({
      tempFilePath,
      success: ({ savedFilePath }) => resolve(savedFilePath),
      fail: reject,
    });
  });
}

async function loadCachedMaterialFile(cacheKey: string, url: string, header: Record<string, string>) {
  const cachedFilePath = uni.getStorageSync(cacheKey);
  if (typeof cachedFilePath === 'string' && cachedFilePath) {
    return cachedFilePath;
  }

  const tempFilePath = await downloadMiniappFile(buildMpRequestURL(url), 'protected', header);
  const savedFilePath = await saveMaterialFile(tempFilePath);
  uni.setStorageSync(cacheKey, savedFilePath);
  return savedFilePath;
}

export function loadMiniappDisabilityMaterialThumbnail(
  material: { fileId: string; thumbnail128Url: string },
  header: Record<string, string>,
) {
  return loadCachedMaterialFile(
    `${MATERIAL_THUMBNAIL_CACHE_KEY_PREFIX}:${material.fileId}:${material.thumbnail128Url}`,
    material.thumbnail128Url,
    header,
  );
}

export function loadMiniappDisabilityMaterialOriginal(
  fileId: string,
  request: MiniappMaterialAccessRequest,
) {
  return loadCachedMaterialFile(
    `${MATERIAL_ORIGINAL_CACHE_KEY_PREFIX}:${fileId}:${request.url}`,
    request.url,
    request.header,
  );
}
