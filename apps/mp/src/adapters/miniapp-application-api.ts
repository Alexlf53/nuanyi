import {
  mapMiniappApplicationCreateResponse,
  mapMiniappApplicationPrecheckResponse,
  type MiniappApplicationCreateRequestDto,
  type MiniappApplicationPrecheckRequestDto,
  type MiniappApplicationCreateResultDto,
  type MiniappApplicationPrecheckResultDto,
} from './miniapp-application-mapper';
import {
  mapMiniappApplicationRecordPage,
  mapMiniappApplicationRecordDetail,
  type MiniappApplicationRecordDetailDto,
  type MiniappApplicationRecordPageDto
} from './miniapp-application-record-mapper';
import { createMiniappSessionHeader } from './miniapp-session';
import { mpRequestData } from './mp-request';

export {
  mapApplicationBlockReason,
  mapMiniappApplicationCreateResponse,
  mapMiniappApplicationPrecheckResponse,
  type ApplicationCreateViewModel,
  type ApplicationPrecheckViewModel,
  type MiniappApplicationCreateRequestDto,
  type MiniappApplicationCreateResultDto,
  type MiniappApplicationPrecheckBlockReason,
  type MiniappApplicationPrecheckRequestDto,
  type MiniappApplicationPrecheckResultDto
} from './miniapp-application-mapper';

const MINIAPP_APPLICATIONS_PATH = '/api/v1/miniapp/applications';
const MINIAPP_APPLICATION_PRECHECK_PATH = '/api/v1/miniapp/applications/precheck';

export interface MiniappApplicationRecordQuery {
  page?: number;
  pageSize?: number;
  startDate?: string;
  endDate?: string;
}

export async function precheckMiniappApplication(data: MiniappApplicationPrecheckRequestDto) {
  const response = await mpRequestData<MiniappApplicationPrecheckResultDto>({
    path: MINIAPP_APPLICATION_PRECHECK_PATH,
    auth: 'protected',
    method: 'POST',
    data,
    header: createMiniappSessionHeader(),
    errorTitle: '投递校验失败'
  });

  return mapMiniappApplicationPrecheckResponse(response);
}

export async function createMiniappApplication(data: MiniappApplicationCreateRequestDto) {
  const response = await mpRequestData<MiniappApplicationCreateResultDto>({
    path: MINIAPP_APPLICATIONS_PATH,
    auth: 'protected',
    method: 'POST',
    data,
    header: createMiniappSessionHeader(),
    errorTitle: '投递失败'
  });

  return mapMiniappApplicationCreateResponse(response);
}

export async function fetchMiniappApplicationRecords(query: MiniappApplicationRecordQuery = {}) {
  const data: Record<string, string | number> = {
    page: query.page ?? 1,
    pageSize: query.pageSize ?? 20,
  };
  if (query.startDate) data.startDate = query.startDate;
  if (query.endDate) data.endDate = query.endDate;

  const response = await mpRequestData<MiniappApplicationRecordPageDto>({
    path: MINIAPP_APPLICATIONS_PATH,
    auth: 'protected',
    data,
    header: createMiniappSessionHeader(),
    errorTitle: '投递记录加载失败',
    preserveErrorMessage: true,
  });

  return mapMiniappApplicationRecordPage(response);
}

export async function fetchMiniappApplicationRecordDetail(applicationId: string) {
  const response = await mpRequestData<MiniappApplicationRecordDetailDto>({
    path: `${MINIAPP_APPLICATIONS_PATH}/${encodeURIComponent(applicationId)}`,
    auth: 'protected',
    header: createMiniappSessionHeader(),
    errorTitle: '投递详情加载失败'
  });

  return mapMiniappApplicationRecordDetail(response);
}
