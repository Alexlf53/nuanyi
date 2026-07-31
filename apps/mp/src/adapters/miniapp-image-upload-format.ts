export type MiniappImageMimeType = 'image/jpeg' | 'image/png' | 'image/webp';

const MAX_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024;

function imageMimeTypeFromFileName(fileName: string): MiniappImageMimeType | undefined {
  const extension = fileName.split('.').pop()?.toLowerCase();
  if (extension === 'jpg' || extension === 'jpeg') return 'image/jpeg';
  if (extension === 'png') return 'image/png';
  if (extension === 'webp') return 'image/webp';
  return undefined;
}

function ensureFileSize(fileSize: number) {
  if (fileSize > MAX_UPLOAD_SIZE_BYTES) {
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
    return 'application/pdf';
  }
  throw new Error(
    isSupplementary
      ? '补充材料仅支持 JPG、JPEG、PNG、WEBP 或 PDF'
      : '认证图片仅支持 JPG、JPEG、PNG 或 WEBP',
  );
}
