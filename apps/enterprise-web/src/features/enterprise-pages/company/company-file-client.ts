import { enterpriseCompanyCertificationFileUploadMeta } from '@nuanyi/shared-kernel';

import type { CompanyOnboardingSessionContext } from './company-onboarding-api-adapter';
import type { CompanyOnboardingUploadRef } from './company-onboarding-model';
import {
  requestEnterpriseApiDataWithError,
  resolveEnterpriseApiUrl,
} from '../../enterprise-session/enterprise-api-transport';

export const companyFileEndpoints = {
  prepareLogoUpload: '/api/v1/enterprise/company/files/logo/prepare',
  prepareLicenseUpload: '/api/v1/enterprise/company/files/license/prepare',
} as const;

export const companyCertificationImageAccept = enterpriseCompanyCertificationFileUploadMeta.allowedMimeTypes.join(',');
export const companyCertificationImageFormatHint = '支持 JPG、PNG、WEBP 格式';
export const companyCertificationImageSizeHint = `单个文件不超过 ${enterpriseCompanyCertificationFileUploadMeta.maxFileSizeBytes / 1024 / 1024}MB`;

interface CompanyFilePrepareRequest {
  fileName: string;
  mimeType?: string;
  fileSize?: number;
}

type CompanyFilePrepareResponse = CompanyOnboardingUploadRef;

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

export async function uploadPreparedCompanyFile(
  prepared: CompanyOnboardingUploadRef,
  file: File,
): Promise<CompanyOnboardingUploadRef> {
  const response = await fetch(resolveEnterpriseApiUrl(prepared.uploadUrl), {
    method: prepared.uploadMethod,
    headers: {
      ...prepared.headers,
      'content-type': file.type,
    },
    body: file,
  });
  const payload = await response.json() as { success: boolean };
  if (!response.ok || !payload.success) {
    throw new Error('文件上传失败，请稍后重试');
  }
  return prepared;
}

async function requestCompanyFilePrepare(
  path: string,
  input: CompanyFilePrepareRequest,
  sessionContext: CompanyOnboardingSessionContext,
): Promise<CompanyFilePrepareResponse> {
  return requestEnterpriseApiDataWithError<CompanyFilePrepareResponse>(path, {
    method: 'POST',
    body: JSON.stringify(input),
    sessionContext,
    fallbackMessage: '文件上传准备失败，请稍后重试',
    mapError: toReadableCompanyFileError,
  });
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
