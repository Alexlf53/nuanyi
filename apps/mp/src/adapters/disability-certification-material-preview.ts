export type DisabilityCertificationMaterialPreviewMode = 'image' | 'document';

interface MaterialPreviewOptions {
  fileName: string;
  mimeType?: string;
  filePath: string;
  previewImage: (options: {
    current: string;
    urls: string[];
    success?: (result: unknown) => void;
    fail?: (error: unknown) => void;
  }) => void;
  openDocument: (options: {
    filePath: string;
    showMenu: boolean;
    success?: (result: unknown) => void;
    fail?: (error: unknown) => void;
  }) => void;
}

export function getDisabilityCertificationMaterialPreviewMode(
  fileName: string,
  mimeType?: string,
): DisabilityCertificationMaterialPreviewMode {
  return mimeType === 'application/pdf' || fileName.toLowerCase().endsWith('.pdf')
    ? 'document'
    : 'image';
}

export function previewDisabilityCertificationMaterial(options: MaterialPreviewOptions): Promise<void> {
  return new Promise((resolve, reject) => {
    if (getDisabilityCertificationMaterialPreviewMode(options.fileName, options.mimeType) === 'document') {
      options.openDocument({ filePath: options.filePath, showMenu: true, success: () => resolve(), fail: reject });
      return;
    }

    options.previewImage({ current: options.filePath, urls: [options.filePath], success: () => resolve(), fail: reject });
  });
}
