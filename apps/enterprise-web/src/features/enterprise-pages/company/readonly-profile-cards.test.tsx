import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';

import { AssetInfoCard } from './asset-info-card';

describe('readonly company file display', () => {
  it('renders uploaded materials as previewable image thumbnails without file metadata', () => {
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
    assert.doesNotMatch(markup, /公司 Logo/);
    assert.doesNotMatch(markup, /营业执照/);
  });
});
