import {
  mapMiniappResumeResponse,
  type MiniappResumeDto,
  type SaveMiniappResumeRequestDto
} from './miniapp-resume-mapper';
import { createMiniappSessionHeader } from './miniapp-session';
import { mpRequestData } from './mp-request';

export {
  createResumeEditForm,
  mapMiniappResumeResponse,
  mapResumeEditFormToSaveRequest,
  type MiniappResumeDto,
  type SaveMiniappResumeRequestDto
} from './miniapp-resume-mapper';

const MINIAPP_RESUME_CURRENT_PATH = '/api/v1/miniapp/resume/current';

export async function fetchMiniappCurrentResume() {
  const resume = await mpRequestData<MiniappResumeDto>({
    path: MINIAPP_RESUME_CURRENT_PATH,
    auth: 'protected',
    header: createMiniappSessionHeader(),
    errorTitle: '简历加载失败'
  });

  return mapMiniappResumeResponse(resume);
}

export async function saveMiniappCurrentResume(data: SaveMiniappResumeRequestDto) {
  const resume = await mpRequestData<MiniappResumeDto>({
    path: MINIAPP_RESUME_CURRENT_PATH,
    auth: 'protected',
    method: 'PUT',
    data,
    header: createMiniappSessionHeader(),
    errorTitle: '简历保存失败'
  });

  return mapMiniappResumeResponse(resume);
}
