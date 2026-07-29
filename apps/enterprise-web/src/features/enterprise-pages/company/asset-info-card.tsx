import { Card, Image, Space } from 'antd';

import type { CompanyOnboardingFormValues } from './company-onboarding-model';

export function AssetInfoCard({
  values,
  licenseUploaded,
}: {
  values: CompanyOnboardingFormValues;
  licenseUploaded: boolean;
}) {
  return (
    <Card title="证照信息/材料信息">
      <Space orientation="vertical" size={16} style={{ width: '100%' }}>
        <div className="enterprise-readonly-material-grid">
          {values.logoUploaded && values.logoFileRef?.fileUrl ? (
            <Image className="enterprise-material-thumbnail" preview src={values.logoFileRef.fileUrl} alt="公司材料图片" />
          ) : null}
          {licenseUploaded && values.licenseFileRef?.fileUrl ? (
            <Image className="enterprise-material-thumbnail" preview src={values.licenseFileRef.fileUrl} alt="公司材料图片" />
          ) : null}
        </div>
      </Space>
    </Card>
  );
}
