import {
  createMiniappResumeAttachment,
  fetchMiniappCurrentResume,
  saveMiniappCurrentResume,
  type CreateResumeAttachmentRequestDto,
  type SaveMiniappResumeRequestDto
} from './miniapp-resume-api';

export async function loadCurrentResume() {
  return fetchMiniappCurrentResume();
}

export async function saveCurrentResume(data: SaveMiniappResumeRequestDto) {
  return saveMiniappCurrentResume(data);
}

export async function createResumeAttachment(data: CreateResumeAttachmentRequestDto) {
  return createMiniappResumeAttachment(data);
}
