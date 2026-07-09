export const companyFilePendingMessage = '待文件 API 接入';

export const companyFileEndpoints = {
  prepareLogoUpload: '/api/v1/enterprise/company/files/logo/prepare',
  prepareLicenseUpload: '/api/v1/enterprise/company/files/license/prepare',
} as const;

export function getCompanyFilePendingMessage() {
  return companyFilePendingMessage;
}
