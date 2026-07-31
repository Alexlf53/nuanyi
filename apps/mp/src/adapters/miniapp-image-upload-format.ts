import {
  miniappDisabilitySupplementaryUploadMimeTypes,
  miniappImageUploadMaxFileSizeBytes,
  miniappImageUploadMimeTypes,
  type MiniappImageUploadMimeType,
} from '@nuanyi/shared-kernel';

export type MiniappImageMimeType = MiniappImageUploadMimeType;

const [jpegMimeType, pngMimeType, webpMimeType] = miniappImageUploadMimeTypes;
const [, , , pdfMimeType] = miniappDisabilitySupplementaryUploadMimeTypes;

function imageMimeTypeFromFileName(fileName: string): MiniappImageMimeType | undefined {
  const extension = fileName.split('.').pop()?.toLowerCase();
  if (extension === 'jpg' || extension === 'jpeg') return jpegMimeType;
  if (extension === 'png') return pngMimeType;
  if (extension === 'webp') return webpMimeType;
  return undefined;
}

function ensureFileSize(fileSize: number) {
  if (fileSize > miniappImageUploadMaxFileSizeBytes) {
    throw new Error('文件大小不能超过 10MB');
  }
}

export function validateMiniappAvatarImage(fileName: string, fileSize: number): MiniappImageMimeType {
  const mimeType = imageMimeTypeFromFileName(fileName);
  if (!mimeType) {
    throw new Error('头像仅支持 JPG、JPEG、PNG 或 WEBP 图片');
  }
  ensureFileSize(fileSize);
  return mimeType;
}

export function validateMiniappCertificationMaterial(
  fileName: string,
  fileSize: number,
  isSupplementary: boolean,
): MiniappImageMimeType | 'application/pdf' {
  const imageMimeType = imageMimeTypeFromFileName(fileName);
  if (imageMimeType) {
    ensureFileSize(fileSize);
    return imageMimeType;
  }
  if (isSupplementary && fileName.toLowerCase().endsWith('.pdf')) {
    ensureFileSize(fileSize);
    return pdfMimeType;
  }
  throw new Error(
    isSupplementary
      ? '补充材料仅支持 JPG、JPEG、PNG、WEBP 或 PDF'
      : '认证图片仅支持 JPG、JPEG、PNG 或 WEBP',
  );
}
