import { getCompanyLogoAvatarText } from './company-logo-avatar';

if (getCompanyLogoAvatarText({ shortName: '暖益科技', companyName: '杭州暖益科技有限公司' }) !== '暖益科技') {
  throw new Error('Company logo avatar should prefer shortName.');
}

if (getCompanyLogoAvatarText({ companyName: '杭州暖益科技有限公司' }) !== '杭州暖益') {
  throw new Error('Company logo avatar should use companyName when shortName is empty.');
}

if (getCompanyLogoAvatarText({}) !== '企业') {
  throw new Error('Company logo avatar should provide enterprise text fallback.');
}
