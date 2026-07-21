import {
  fetchMiniappCurrentResume,
  saveMiniappCurrentResume,
  type SaveMiniappResumeRequestDto
} from './miniapp-resume-api';
import {
  deleteMiniappResumeAttachment,
  downloadMiniappResumeAttachment,
  listMiniappResumeAttachments,
} from './miniapp-resume-attachment-read-api';
import {
  commitMiniappResumeAttachmentUpload,
  prepareMiniappResumeAttachmentUpload,
  uploadPreparedMiniappResumeAttachment,
} from './miniapp-resume-attachment-upload-api';
import type { PrepareMiniappResumeAttachmentUploadRequestDto } from '@nuanyi/shared-kernel';
import type { ResumeCenterViewModel } from '@/types/models';

export interface ResumeReadinessItem {
  id: 'basic' | 'expectation' | 'education' | 'work' | 'attachment';
  title: string;
  statusText: string;
  complete: boolean;
  target: { section: 'basic' | 'expectation' | 'education' | 'work' | 'attachment'; action?: 'edit' | 'add' };
}

export function createResumeReadinessItems(resume?: ResumeCenterViewModel): ResumeReadinessItem[] {
  const basicComplete = Boolean(resume?.basicInfo.name && resume.basicInfo.name !== '姓名待补充' && resume.basicInfo.mobile);
  const expectationComplete = Boolean(resume?.expectation?.title && resume.expectation?.cities?.length);
  const educationComplete = Boolean(resume?.educationExperiences.length);
  const workComplete = Boolean(resume?.workExperiences.length);
  const attachmentComplete = (resume?.summary.attachmentCount ?? 0) > 0;
  const latestAttachmentStatus = resume?.latestAttachment
    ? `${resume.latestAttachment.fileName} · ${resume.latestAttachment.uploadedAt || '刚刚更新'}`
    : '附件简历待上传';

  return [
    {
      id: 'basic',
      title: '基础信息',
      statusText: basicComplete ? '已补齐' : '姓名或手机号待补充',
      complete: basicComplete,
      target: { section: 'basic' }
    },
    {
      id: 'expectation',
      title: '求职期望',
      statusText: expectationComplete ? '已补齐' : '岗位或城市待补充',
      complete: expectationComplete,
      target: { section: 'expectation' }
    },
    {
      id: 'education',
      title: '教育经历',
      statusText: educationComplete ? `已填写 ${resume?.educationExperiences.length ?? 0} 段` : '教育经历待补充',
      complete: educationComplete,
      target: { section: 'education', action: educationComplete ? 'edit' : 'add' }
    },
    {
      id: 'work',
      title: '工作经历',
      statusText: workComplete ? `已填写 ${resume?.workExperiences.length ?? 0} 段` : '工作经历待补充',
      complete: workComplete,
      target: { section: 'work', action: workComplete ? 'edit' : 'add' }
    },
    {
      id: 'attachment',
      title: '附件简历',
      statusText: attachmentComplete ? latestAttachmentStatus : '附件简历待上传',
      complete: attachmentComplete,
      target: { section: 'attachment' }
    }
  ];
}

export async function loadCurrentResume() {
  return fetchMiniappCurrentResume();
}

export async function saveCurrentResume(data: SaveMiniappResumeRequestDto) {
  return saveMiniappCurrentResume(data);
}

export async function uploadResumeAttachment(data: PrepareMiniappResumeAttachmentUploadRequestDto & { filePath: string }, onProgress?: (progress: number) => void) {
  const { filePath, ...request } = data;
  const prepared = await prepareMiniappResumeAttachmentUpload(request);
  await uploadPreparedMiniappResumeAttachment(prepared, filePath, onProgress);
  return commitMiniappResumeAttachmentUpload({ ...request, uploadToken: prepared.uploadToken, fileId: prepared.fileId });
}
export async function listResumeAttachments() { return listMiniappResumeAttachments(); }
export async function deleteResumeAttachment(id: string) { await deleteMiniappResumeAttachment(id); }
export async function downloadResumeAttachment(id: string) { return downloadMiniappResumeAttachment(id); }
