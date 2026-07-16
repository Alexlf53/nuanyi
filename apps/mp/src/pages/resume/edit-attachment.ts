import { createResumeAttachment } from '@/adapters/resume-adapter';
import type { ResumeAttachmentViewModel } from '@/adapters/miniapp-resume-mapper';

export interface AttachmentDraft {
  attachmentId?: string;
  name: string;
  sizeText: string;
  statusText: string;
  downloadUrl?: string;
}

interface ResumeAttachmentFile {
  name: string;
  size: number;
}

async function chooseResumeAttachmentFile() {
  const chooseFile = uni.chooseMessageFile as undefined | ((options: {
    count: number;
    type: 'file';
    extension: string[];
    success: (result: { tempFiles: Array<{ name: string; size: number }> }) => void;
    fail?: () => void;
  }) => void);

  if (!chooseFile) {
    throw new Error('当前环境暂不支持选择附件');
  }

  return new Promise<ResumeAttachmentFile | undefined>((resolve) => {
    chooseFile({
      count: 1,
      type: 'file',
      extension: ['pdf', 'doc', 'docx'],
      success: ({ tempFiles }) => resolve(tempFiles[0]),
      fail: () => resolve(undefined),
    });
  });
}

function normalizeAttachmentFileType(file: ResumeAttachmentFile) {
  const extension = file.name.split('.').pop()?.toLowerCase();
  if (!extension || !['pdf', 'doc', 'docx'].includes(extension)) {
    throw new Error('附件仅支持 pdf、doc、docx');
  }
  return extension;
}

function validateAttachmentFileSize(file: ResumeAttachmentFile) {
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('附件大小不能超过 10MB');
  }
}

export async function selectResumeAttachment() {
  const file = await chooseResumeAttachmentFile();
  if (!file) {
    return undefined;
  }
  const fileType = normalizeAttachmentFileType(file);
  validateAttachmentFileSize(file);
  return {
    file,
    fileType,
  };
}

export async function uploadResumeAttachment(file: ResumeAttachmentFile, fileType: string) {
  return createResumeAttachment({
    fileName: file.name,
    fileType,
    fileSize: file.size,
  });
}

export function toAttachmentDraft(attachment: ResumeAttachmentViewModel): AttachmentDraft {
  return {
    attachmentId: attachment.attachmentId,
    name: attachment.fileName,
    sizeText: attachment.fileSizeText,
    statusText: attachment.downloadUrl
      ? `附件信息已同步，更新于 ${attachment.uploadedAt || '刚刚'}。`
      : `附件信息已同步，更新于 ${attachment.uploadedAt || '刚刚'}；当前还不能直接下载。`,
    downloadUrl: attachment.downloadUrl,
  };
}

export function createFailedAttachmentDraft(file: ResumeAttachmentFile): AttachmentDraft {
  return {
    name: file.name,
    sizeText: `${(file.size / 1024 / 1024).toFixed(1)}MB`,
    statusText: '上传失败，请稍后重试。',
  };
}
