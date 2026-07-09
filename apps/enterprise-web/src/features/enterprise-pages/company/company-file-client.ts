import type { CompanyOnboardingSessionContext } from './company-onboarding-api-adapter';
import type { CompanyOnboardingUploadRef } from './company-onboarding-model';

export const companyFileEndpoints = {
  prepareLogoUpload: '/api/v1/enterprise/company/files/logo/prepare',
  prepareLicenseUpload: '/api/v1/enterprise/company/files/license/prepare',
} as const;

interface CompanyFilePrepareRequest {
  fileName: string;
  mimeType?: string;
  fileSize?: number;
}

interface CompanyFilePrepareResponse extends CompanyOnboardingUploadRef {}

interface CompanyFileResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    message?: string;
  };
}

const apiBaseUrl = normalizeClientApiBaseUrl(
  process.env.NEXT_PUBLIC_API_BASE_URL ?? process.env.NEXT_PUBLIC_NUANYI_API_BASE_URL,
);

const enterpriseSessionHeaders = {
  companyId: 'x-enterprise-session-company-id',
  accountId: 'x-enterprise-session-account-id',
} as const;

export async function prepareCompanyLogoUpload(
  input: CompanyFilePrepareRequest,
  sessionContext: CompanyOnboardingSessionContext,
) {
  return requestCompanyFilePrepare(companyFileEndpoints.prepareLogoUpload, input, sessionContext);
}

export async function prepareCompanyLicenseUpload(
  input: CompanyFilePrepareRequest,
  sessionContext: CompanyOnboardingSessionContext,
) {
  return requestCompanyFilePrepare(companyFileEndpoints.prepareLicenseUpload, input, sessionContext);
}

async function requestCompanyFilePrepare(
  path: string,
  input: CompanyFilePrepareRequest,
  sessionContext: CompanyOnboardingSessionContext,
): Promise<CompanyFilePrepareResponse> {
  const response = await fetch(resolveApiUrl(path), {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      [enterpriseSessionHeaders.companyId]: sessionContext.companyId,
      [enterpriseSessionHeaders.accountId]: sessionContext.accountId,
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error(await resolveCompanyFileErrorMessage(response));
  }

  const payload = await response.json() as CompanyFileResponse<CompanyFilePrepareResponse>;
  if (!payload.success || payload.data === undefined) {
    throw new Error(toReadableCompanyFileError(payload.error?.message));
  }

  return payload.data;
}

async function resolveCompanyFileErrorMessage(response: Response): Promise<string> {
  try {
    const payload = await response.json() as { message?: string; error?: { message?: string } };
    return toReadableCompanyFileError(payload.error?.message ?? payload.message);
  } catch {
    return '文件上传准备失败，请稍后重试';
  }
}

function toReadableCompanyFileError(message?: string): string {
  const normalizedMessage = message?.toLowerCase() ?? '';

  if (
    normalizedMessage.includes('unauthorized')
    || normalizedMessage.includes('forbidden')
    || normalizedMessage.includes('401')
    || normalizedMessage.includes('403')
    || message?.includes('登录态')
  ) {
    return '请重新登录后再试';
  }

  if (
    normalizedMessage.includes('failed to fetch')
    || normalizedMessage.includes('request failed')
    || normalizedMessage.includes('internal server error')
    || normalizedMessage.includes('status')
    || message?.includes('接口')
  ) {
    return '文件上传准备失败，请稍后重试';
  }

  return message?.trim() || '文件上传准备失败，请稍后重试';
}

function normalizeClientApiBaseUrl(value: string | undefined): string {
  if (!value) {
    return '';
  }

  const baseUrl = value.replace(/\/$/, '');
  if (baseUrl.endsWith('/api/v1')) {
    return baseUrl;
  }

  return baseUrl.endsWith('/api') ? `${baseUrl}/v1` : `${baseUrl}/api/v1`;
}

function resolveApiUrl(path: string): string {
  const apiPath = path.startsWith('/') ? path : `/${path}`;
  return apiBaseUrl ? `${apiBaseUrl}${apiPath}` : `/api/v1${apiPath}`;
}
