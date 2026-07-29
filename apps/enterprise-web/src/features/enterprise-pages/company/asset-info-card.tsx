import { Card, Image, Space } from 'antd';

import type { CompanyOnboardingFormValues } from './company-onboarding-model';
import { useCompanyMaterialPreview } from './use-company-material-preview';

export function AssetInfoCard({
  values,
  licenseUploaded,
}: {
  values: CompanyOnboardingFormValues;
  licenseUploaded: boolean;
}) {
  const logoUrl = useCompanyMaterialPreview(values.logoFileRef?.fileUrl);
  const licenseUrl = useCompanyMaterialPreview(values.licenseFileRef?.fileUrl);

  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      {licenseUploaded && licenseUrl ? (
        <Card title="营业执照">
          <Image
            className="enterprise-material-thumbnail"
            preview
            src={licenseUrl}
            alt="营业执照图片"
            style={{ width: 56, height: 40, objectFit: 'cover' }}
          />
        </Card>
      ) : null}
      {values.logoUploaded && logoUrl ? (
        <Card title="公司 Logo">
          <Image
            className="enterprise-material-thumbnail"
            preview
            src={logoUrl}
            alt="公司 Logo 图片"
            style={{ width: 56, height: 40, objectFit: 'cover' }}
          />
        </Card>
      ) : null}
    </Space>
  );
}
