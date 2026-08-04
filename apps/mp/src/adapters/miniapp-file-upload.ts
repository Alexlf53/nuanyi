import { recoverMiniappSessionFrom401 } from './miniapp-session-recovery';

export type MiniappFileRequestAuth = 'protected' | 'anonymous';
export interface MiniappFileDownload {
  promise: Promise<string>;
  abort(): void;
}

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

export interface MiniappPreparedFileUpload { uploadUrl: string; uploadToken: string; headers: Record<string, string>; filePath: string; onProgress?: (progress: number) => void; }

export function mapMiniappFileUploadPreparation(input: MiniappFileUploadPreparation): MiniappFileUploadPreparation {
  return input;
}

export function mapMiniappFileUploadResult(input: MiniappFileUploadResult): MiniappFileUploadResult {
  return input;
}

function readFile(filePath: string): Promise<ArrayBuffer> {
  const getFileSystemManager = uni.getFileSystemManager as undefined | (() => { readFile(options: { filePath: string; success: (result: { data: ArrayBuffer }) => void; fail: () => void }): void });
  const manager = getFileSystemManager?.();
  if (!manager) return Promise.reject(new Error('当前环境暂不支持读取附件'));
  return new Promise((resolve, reject) => manager.readFile({ filePath, success: ({ data }) => resolve(data), fail: () => reject(new Error('附件读取失败')) }));
}

export async function uploadMiniappPreparedFile(input: MiniappPreparedFileUpload): Promise<void> {
  const data = await readFile(input.filePath);
  return new Promise((resolve, reject) => {
    const task = uni.request({ url: input.uploadUrl, method: 'POST', data, header: { ...input.headers, 'x-upload-token': input.uploadToken, 'content-type': 'application/octet-stream' }, success: ({ statusCode }) => statusCode >= 200 && statusCode < 300 ? resolve() : reject(new Error('附件文件上传失败')), fail: () => reject(new Error('附件文件上传失败')) });
    const progressTask = task as typeof task & { onProgressUpdate?: (callback: (event: { progress: number }) => void) => void };
    if (progressTask.onProgressUpdate) {
      progressTask.onProgressUpdate(({ progress }) => {
        if (input.onProgress) {
          input.onProgress(progress);
        }
      });
    }
  });
}

export function startMiniappFileDownload(
  url: string,
  auth: MiniappFileRequestAuth,
  header: Record<string, string>,
  onProgress?: (progress: number) => void,
): MiniappFileDownload {
  let task: ReturnType<typeof uni.downloadFile>;
  const promise = new Promise<string>((resolve, reject) => {
    task = uni.downloadFile({
      url,
      header,
      success: ({ statusCode, tempFilePath }) => {
        if (statusCode === 401 && auth === 'protected') {
          recoverMiniappSessionFrom401();
        }
        if (statusCode >= 200 && statusCode < 300 && tempFilePath) {
          resolve(tempFilePath);
          return;
        }
        reject(new Error('附件下载失败'));
      },
      fail: () => reject(new Error('附件下载失败')),
    });
    task.onProgressUpdate(({ progress }: { progress: number }) => onProgress?.(progress));
  });

  return { promise, abort: () => task.abort() };
}

export function downloadMiniappFile(url: string, auth: MiniappFileRequestAuth, header: Record<string, string>): Promise<string> {
  return startMiniappFileDownload(url, auth, header).promise;
}
