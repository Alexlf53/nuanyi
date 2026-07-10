import {
  mapMiniappApplicationCreateResponse,
  mapMiniappApplicationPrecheckResponse,
  type MiniappApplicationCreateRequestDto,
  type MiniappApplicationCreateResponse,
  type MiniappApplicationPrecheckRequestDto,
  type MiniappApplicationPrecheckResponse
} from './miniapp-application-mapper';
import {
  mapMiniappApplicationRecordDetail,
  mapMiniappApplicationRecordListItem,
  type MiniappApplicationRecordDetailDto,
  type MiniappApplicationRecordListItemDto
} from './miniapp-application-record-mapper';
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

interface PageResponseDto<T> {
  items: T[];
}

interface ApiEnvelope<T> {
  success?: boolean;
  data?: T;
  error?: {
    message?: string;
  };
}

function unwrap<T>(input: ApiEnvelope<T> | T, fallbackTitle: string): T {
  if (typeof input === 'object' && input !== null && 'success' in input) {
    if (input.success === false) {
      throw new Error(input.error?.message || fallbackTitle);
    }

    return input.data as T;
  }

  return input as T;
}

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

export async function fetchMiniappApplicationRecords() {
  const response = await mpRequest<ApiEnvelope<PageResponseDto<MiniappApplicationRecordListItemDto>> | PageResponseDto<MiniappApplicationRecordListItemDto>>({
    path: MINIAPP_APPLICATIONS_PATH,
    header: createMiniappSessionHeader(),
    errorTitle: '投递记录加载失败'
  });

  return unwrap(response, '投递记录加载失败').items.map(mapMiniappApplicationRecordListItem);
}

export async function fetchMiniappApplicationRecordDetail(applicationId: string) {
  const response = await mpRequest<ApiEnvelope<MiniappApplicationRecordDetailDto> | MiniappApplicationRecordDetailDto>({
    path: `${MINIAPP_APPLICATIONS_PATH}/${encodeURIComponent(applicationId)}`,
    header: createMiniappSessionHeader(),
    errorTitle: '投递详情加载失败'
  });

  return mapMiniappApplicationRecordDetail(unwrap(response, '投递详情加载失败'));
}
