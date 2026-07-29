import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';

import { AssetInfoCard } from './asset-info-card';
import { Form } from 'antd';
import { CompanyInfoCard } from './basic-info-card';
import { LicenseInfoCard } from './license-upload-card';
import { CompanyAuthResultAlert } from './status-steps-card';
import { CompanyAuthStatus } from '@nuanyi/shared-kernel';

describe('readonly company file display', () => {
  it('renders uploaded license and logo in separate preview cards', () => {
    const markup = renderToStaticMarkup(
      <AssetInfoCard
        licenseUploaded
        values={{
          companyName: '', shortName: '', creditCode: '', legalPersonName: '', registeredAddress: '', registeredRegion: [], address: '',
          recruitmentContact: '', recruitmentContactPhone: '', landlinePhone: '', wechatId: '', contactEmail: '',
          accessibilityTags: [],
          logoUploaded: true,
          logoFileName: 'company-logo.png',
          logoFileRef: { fileId: 'logo-1', fileName: 'company-logo.png', fileUrl: '/materials/company-logo.png' },
          licenseUploaded: true,
          licenseName: 'business-license.png',
          licenseFileRef: { fileId: 'license-1', fileName: 'business-license.png', fileUrl: '/materials/business-license.png' },
        }}
      />,
    );

    assert.match(markup, /company-logo\.png/);
    assert.match(markup, /business-license\.png/);
    assert.match(markup, /公司 Logo/);
    assert.match(markup, /营业执照/);
  });

  it('uses the uploaded file URLs for editable logo and license thumbnails', () => {
    const values = {
      companyName: '', shortName: '', creditCode: '', legalPersonName: '', registeredAddress: '', registeredRegion: [], address: '',
      recruitmentContact: '', recruitmentContactPhone: '', landlinePhone: '', wechatId: '', contactEmail: '',
      accessibilityTags: [], logoUploaded: true, logoFileName: 'company-logo.png',
      logoFileRef: { fileId: 'logo-1', fileName: 'company-logo.png', fileUrl: '/materials/company-logo.png' },
      licenseUploaded: true, licenseName: 'business-license.png',
      licenseFileRef: { fileId: 'license-1', fileName: 'business-license.png', fileUrl: '/materials/business-license.png' },
    };
    const markup = renderToStaticMarkup(
      <Form initialValues={values}>
        <LicenseInfoCard licenseUploaded licenseUrl={values.licenseFileRef.fileUrl} onUpload={() => undefined} onRemove={() => undefined} />
        <CompanyInfoCard values={values} readOnly={false} logoUploaded onLogoUpload={() => undefined} onLogoRemove={() => undefined} />
      </Form>,
    );

    assert.match(markup, /company-logo\.png/);
    assert.match(markup, /business-license\.png/);
    assert.match(markup, /height:40px;width:56px;object-fit:cover/);
  });

  it('does not repeat the rejection reason outside the rejected status highlight', () => {
    const markup = renderToStaticMarkup(
      <CompanyAuthResultAlert
        mode="rejected"
        review={{ status: CompanyAuthStatus.Rejected, rejectReason: '营业执照不清晰' }}
      />,
    );

    assert.equal(markup, '');
  });
});
