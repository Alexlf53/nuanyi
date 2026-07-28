import { createMiniappSessionHeader } from './miniapp-session';
import { mpRequest } from './mp-request';
import type {
  MiniappJobExpectationDto,
  MiniappJobExpectationsDto,
  MiniappJobExpectationWriteDto,
} from '@nuanyi/shared-kernel';

const MINIAPP_JOB_EXPECTATIONS_PATH = '/api/v1/miniapp/job-expectations';

interface MiniappApiEnvelope<T> {
  success?: boolean;
  data?: T;
  error?: { message?: string };
}

export type { MiniappJobExpectationDto, MiniappJobExpectationWriteDto };

function unwrap(response: MiniappApiEnvelope<MiniappJobExpectationsDto> | MiniappJobExpectationsDto, errorTitle: string) {
  if ('items' in response) {
    return response.items;
  }

  if (response.success === false || !response.data) {
    throw new Error(response.error?.message || errorTitle);
  }
  return response.data.items;
}

export async function fetchMiniappJobExpectations() {
  const response = await mpRequest<MiniappApiEnvelope<MiniappJobExpectationsDto> | MiniappJobExpectationsDto>({
    path: MINIAPP_JOB_EXPECTATIONS_PATH,
    auth: 'protected',
    header: createMiniappSessionHeader(),
    errorTitle: '求职期望加载失败',
  });

  return unwrap(response, '求职期望加载失败');
}

export async function createMiniappJobExpectation(data: MiniappJobExpectationWriteDto) {
  const response = await mpRequest<MiniappApiEnvelope<MiniappJobExpectationsDto> | MiniappJobExpectationsDto>({
    path: MINIAPP_JOB_EXPECTATIONS_PATH,
    auth: 'protected',
    method: 'POST',
    data,
    header: createMiniappSessionHeader(),
    errorTitle: '求职期望保存失败',
    preserveErrorMessage: true,
  });

  return unwrap(response, '求职期望保存失败');
}

export async function updateMiniappJobExpectation(expectationId: string, data: MiniappJobExpectationWriteDto) {
  const response = await mpRequest<MiniappApiEnvelope<MiniappJobExpectationsDto> | MiniappJobExpectationsDto>({
    path: `${MINIAPP_JOB_EXPECTATIONS_PATH}/${encodeURIComponent(expectationId)}`,
    auth: 'protected',
    method: 'PUT',
    data,
    header: createMiniappSessionHeader(),
    errorTitle: '求职期望保存失败',
    preserveErrorMessage: true,
  });

  return unwrap(response, '求职期望保存失败');
}

export async function deleteMiniappJobExpectation(expectationId: string) {
  const response = await mpRequest<MiniappApiEnvelope<MiniappJobExpectationsDto> | MiniappJobExpectationsDto>({
    path: `${MINIAPP_JOB_EXPECTATIONS_PATH}/${encodeURIComponent(expectationId)}`,
    auth: 'protected',
    method: 'DELETE',
    header: createMiniappSessionHeader(),
    errorTitle: '求职期望删除失败',
  });

  return unwrap(response, '求职期望删除失败');
}

export async function setCurrentMiniappJobExpectation(expectationId: string) {
  const response = await mpRequest<MiniappApiEnvelope<MiniappJobExpectationsDto> | MiniappJobExpectationsDto>({
    path: `${MINIAPP_JOB_EXPECTATIONS_PATH}/${encodeURIComponent(expectationId)}/current`,
    auth: 'protected',
    method: 'PUT',
    header: createMiniappSessionHeader(),
    errorTitle: '当前期望设置失败',
  });

  return unwrap(response, '当前期望设置失败');
}
