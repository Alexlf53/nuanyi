import { Avatar } from 'antd';

export interface CompanyLogoAvatarName {
  companyName?: string;
  shortName?: string;
}

export function getCompanyLogoAvatarText({ companyName, shortName }: CompanyLogoAvatarName): string {
  const displayName = (shortName?.trim() || companyName?.trim() || '企业');

  return Array.from(displayName).slice(0, 4).join('');
}

export function CompanyLogoAvatar({
  companyName,
  shortName,
  src,
  size = 40,
}: CompanyLogoAvatarName & {
  src?: string;
  size?: number | 'large' | 'small' | 'default';
}) {
  const avatarText = getCompanyLogoAvatarText({ companyName, shortName });

  return (
    <Avatar
      className="enterprise-company-logo-avatar"
      shape="square"
      size={size}
      src={src || undefined}
      alt={`${shortName || companyName || '企业'} Logo`}
      onError={() => false}
    >
      {avatarText}
    </Avatar>
  );
}
