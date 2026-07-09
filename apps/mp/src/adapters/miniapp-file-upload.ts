export interface MiniappFileUploadPreparation {
  fileId: string;
  fileName: string;
  fileUrl: string;
  mimeType: string;
  fileSize: number;
  uploadUrl: string;
  uploadToken: string;
  headers?: Record<string, string>;
}

export interface MiniappFileUploadResult {
  fileId: string;
  fileName: string;
  fileUrl: string;
  mimeType: string;
  fileSize: number;
  uploadUrl: string;
  uploadToken: string;
}

export function mapMiniappFileUploadPreparation(input: MiniappFileUploadPreparation): MiniappFileUploadPreparation {
  return input;
}

export function mapMiniappFileUploadResult(input: MiniappFileUploadResult): MiniappFileUploadResult {
  return input;
}
