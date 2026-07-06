import {
  mapMiniappApplicationCreateResponse,
  mapMiniappApplicationPrecheckResponse,
  type MiniappApplicationCreateRequestDto,
  type MiniappApplicationCreateResponse,
  type MiniappApplicationPrecheckRequestDto,
  type MiniappApplicationPrecheckResponse
} from './miniapp-application-mapper';
import { createMiniappSessionHeader } from './miniapp-session';
import { mpRequest } from './mp-request';

export {
  mapApplicationBlockReason,
  mapMiniappApplicationCreateResponse,
  mapMiniappApplicationPrecheckResponse,
  type ApplicationCreateViewModel,
  type ApplicationPrecheckViewModel,
  type MiniappApplicationCreateRequestDto,
  type MiniappApplicationCreateResultDto,
  type MiniappApplicationCreateResponse,
  type MiniappApplicationPrecheckBlockReason,
  type MiniappApplicationPrecheckRequestDto,
  type MiniappApplicationPrecheckResponse,
  type MiniappApplicationPrecheckResultDto
} from './miniapp-application-mapper';

const MINIAPP_APPLICATIONS_PATH = '/api/v1/miniapp/applications';
const MINIAPP_APPLICATION_PRECHECK_PATH = '/api/v1/miniapp/applications/precheck';

export async function precheckMiniappApplication(data: MiniappApplicationPrecheckRequestDto) {
  const response = await mpRequest<MiniappApplicationPrecheckResponse>({
    path: MINIAPP_APPLICATION_PRECHECK_PATH,
    method: 'POST',
    data,
    header: createMiniappSessionHeader(),
    errorTitle: '投递校验失败'
  });

  return mapMiniappApplicationPrecheckResponse(response);
}

export async function createMiniappApplication(data: MiniappApplicationCreateRequestDto) {
  const response = await mpRequest<MiniappApplicationCreateResponse>({
    path: MINIAPP_APPLICATIONS_PATH,
    method: 'POST',
    data,
    header: createMiniappSessionHeader(),
    errorTitle: '投递失败'
  });

  return mapMiniappApplicationCreateResponse(response);
}
