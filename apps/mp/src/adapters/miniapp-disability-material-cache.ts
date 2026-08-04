import { downloadMiniappFile, startMiniappFileDownload, type MiniappFileDownload } from './miniapp-file-upload';
import { buildMpRequestURL } from './mp-request';

export type { MiniappFileDownload } from './miniapp-file-upload';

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

function getCachedMaterialFile(cacheKey: string) {
  const cachedFilePath = uni.getStorageSync(cacheKey);
  return typeof cachedFilePath === 'string' && cachedFilePath ? cachedFilePath : undefined;
}

async function loadCachedMaterialFile(cacheKey: string, url: string, header: Record<string, string>) {
  const cachedFilePath = getCachedMaterialFile(cacheKey);
  if (cachedFilePath) {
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
  return downloadMiniappDisabilityMaterialOriginal(fileId, request).promise;
}

export function downloadMiniappDisabilityMaterialOriginal(
  fileId: string,
  request: MiniappMaterialAccessRequest,
  onProgress?: (progress: number) => void,
): MiniappFileDownload {
  const cacheKey = `${MATERIAL_ORIGINAL_CACHE_KEY_PREFIX}:${fileId}:${request.url}`;
  const cachedFilePath = getCachedMaterialFile(cacheKey);
  if (cachedFilePath) {
    return { promise: Promise.resolve(cachedFilePath), abort: () => undefined };
  }

  const download = startMiniappFileDownload(
    request.url,
    'protected',
    request.header,
    onProgress,
  );

  return {
    abort: download.abort,
    promise: download.promise.then(async (tempFilePath) => {
      const savedFilePath = await saveMaterialFile(tempFilePath);
      uni.setStorageSync(cacheKey, savedFilePath);
      return savedFilePath;
    }),
  };
}
