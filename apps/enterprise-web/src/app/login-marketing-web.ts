export function buildEnterpriseRegistrationUrl(marketingWebOrigin: string): string {
  return `${marketingWebOrigin.replace(/\/+$/, '')}/care#care-contact`;
}

export const enterpriseMarketingWebOrigin = (
  process.env.NEXT_PUBLIC_MARKETING_WEB_ORIGIN || 'http://127.0.0.1:3008'
).replace(/\/+$/, '');

export const enterpriseRegistrationUrl = buildEnterpriseRegistrationUrl(enterpriseMarketingWebOrigin);
