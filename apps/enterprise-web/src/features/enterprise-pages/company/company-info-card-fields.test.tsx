import assert from 'node:assert/strict';

import { Form } from 'antd';
import { renderToStaticMarkup } from 'react-dom/server';

import { CompanyInfoCard } from './basic-info-card';
import type { CompanyOnboardingFormValues } from './company-onboarding-model';
import { LicenseInfoCard, LicenseUploadGuide } from './license-upload-card';

const values: CompanyOnboardingFormValues = {
  companyName: '暖益测试公司',
  shortName: '暖益测试',
  creditCode: '91330100MA2NUANYI1',
  companyType: '民营企业',
  companySize: '20-99人',
  industry: '互联网/软件/信息技术',
  legalPersonName: '梁启明',
  registeredAddress: '杭州市西湖区暖益路 88 号',
  registeredRegion: ['浙江省', '杭州市', '西湖区'],
  address: '暖益路 88 号',
  recruitmentContact: '企业管理员',
  recruitmentContactPhone: '13800138000',
  landlinePhone: '',
  wechatId: '',
  contactEmail: '',
  accessibilityTags: [],
  logoUploaded: false,
  licenseUploaded: false,
};

function assertCompanyInfoCardFieldCoverage() {
  const editableMarkup = renderToStaticMarkup(
    <Form initialValues={values}>
      <CompanyInfoCard
        values={values}
        readOnly={false}
        logoUploaded={false}
        onLogoUpload={() => undefined}
        onLogoRemove={() => undefined}
      />
    </Form>,
  );
  const readOnlyMarkup = renderToStaticMarkup(
    <CompanyInfoCard
      values={values}
      readOnly
      logoUploaded={false}
      onEdit={() => undefined}
      onLogoUpload={() => undefined}
      onLogoRemove={() => undefined}
    />,
  );

  assert.match(editableMarkup, /法定代表人姓名/);
  assert.match(editableMarkup, /公司规模/);
  assert.match(readOnlyMarkup, /法定代表人姓名/);
  assert.match(readOnlyMarkup, /公司规模/);
  assert.match(readOnlyMarkup, /20-99人/);
  assert.match(readOnlyMarkup, /梁启明/);
  assert.match(readOnlyMarkup, /编辑资料/);
  assert.doesNotMatch(editableMarkup, /disabled=""/);
  assert.doesNotMatch(editableMarkup, /由营业执照 OCR 自动填入/);

  const certificationImageMarkup = renderToStaticMarkup(
    <>
      <Form initialValues={values}>
        <CompanyInfoCard
          values={values}
          readOnly={false}
          logoUploaded={false}
          onLogoUpload={() => undefined}
          onLogoRemove={() => undefined}
        />
      </Form>
      <LicenseInfoCard licenseUploaded={false} onUpload={() => undefined} onRemove={() => undefined} />
    </>,
  );

  assert.match(certificationImageMarkup, /accept="image\/jpeg,image\/png,image\/webp"/);
  assert.doesNotMatch(certificationImageMarkup, /支持 JPG、PNG、WEBP 格式/);
  assert.doesNotMatch(certificationImageMarkup, /单个文件不超过 10MB/);

  const uploadGuideMarkup = renderToStaticMarkup(<LicenseUploadGuide />);
  assert.match(uploadGuideMarkup, /支持 JPG、PNG、WEBP 格式/);
  assert.match(uploadGuideMarkup, /单个文件不超过 10MB/);
  assert.doesNotMatch(uploadGuideMarkup, /支持 JPG、PNG、WEBP 格式，单个文件不超过 10MB/);
}

assertCompanyInfoCardFieldCoverage();
