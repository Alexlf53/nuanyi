import { mapMiniappResumeResponse, type MiniappResumeResponse, type SaveMiniappResumeRequestDto } from './miniapp-resume-mapper';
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
    errorTitle: '简历加载失败'
  });

  return mapMiniappResumeResponse(response);
}

export async function saveMiniappCurrentResume(data: SaveMiniappResumeRequestDto) {
  const response = await mpRequest<MiniappResumeResponse>({
    path: MINIAPP_RESUME_CURRENT_PATH,
    method: 'PUT',
    data,
    errorTitle: '简历保存失败'
  });

  return mapMiniappResumeResponse(response);
}
