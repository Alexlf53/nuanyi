import {
  mapMiniappResumeResponse,
  type MiniappResumeResponse,
  type SaveMiniappResumeRequestDto
} from './miniapp-resume-mapper';
import { createMiniappSessionHeader } from './miniapp-session';
import { mpRequest } from './mp-request';

export {
  createResumeEditForm,
  mapMiniappResumeResponse,
  mapResumeEditFormToSaveRequest,
  type MiniappResumeDto,
  type MiniappResumeResponse,
  type SaveMiniappResumeRequestDto
} from './miniapp-resume-mapper';

const MINIAPP_RESUME_CURRENT_PATH = '/api/v1/miniapp/resume/current';

export async function fetchMiniappCurrentResume() {
  const response = await mpRequest<MiniappResumeResponse>({
    path: MINIAPP_RESUME_CURRENT_PATH,
    auth: 'protected',
    header: createMiniappSessionHeader(),
    errorTitle: '简历加载失败'
  });

  return mapMiniappResumeResponse(response);
}

export async function saveMiniappCurrentResume(data: SaveMiniappResumeRequestDto) {
  const response = await mpRequest<MiniappResumeResponse>({
    path: MINIAPP_RESUME_CURRENT_PATH,
    auth: 'protected',
    method: 'PUT',
    data,
    header: createMiniappSessionHeader(),
    errorTitle: '简历保存失败'
  });

  return mapMiniappResumeResponse(response);
}
