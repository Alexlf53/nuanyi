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
    <Card title="证照信息/材料信息">
      <Space orientation="vertical" size={16} style={{ width: '100%' }}>
        <div className="enterprise-readonly-material-grid">
          {values.logoUploaded && logoUrl ? (
            <Image className="enterprise-material-thumbnail" preview src={logoUrl} alt="公司材料图片" />
          ) : null}
          {licenseUploaded && licenseUrl ? (
            <Image className="enterprise-material-thumbnail" preview src={licenseUrl} alt="公司材料图片" />
          ) : null}
        </div>
      </Space>
    </Card>
  );
}
