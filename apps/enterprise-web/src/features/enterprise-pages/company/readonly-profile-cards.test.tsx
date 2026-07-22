import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';

import { ReadOnlyUploadFile } from './readonly-profile-cards';
import { AssetInfoCard } from './asset-info-card';

describe('readonly company file display', () => {
  it('does not expose an unavailable preview command for an uploaded file', () => {
    const markup = renderToStaticMarkup(
      <ReadOnlyUploadFile uploaded fileName="营业执照.pdf" fileTypeText="营业执照" />,
    );

    assert.match(markup, /营业执照\.pdf/);
    assert.doesNotMatch(markup, /预览/);
  });

  it('does not expose an unavailable preview command in the readonly material card', () => {
    const markup = renderToStaticMarkup(
      <AssetInfoCard
        licenseUploaded
        values={{
          companyName: '', shortName: '', creditCode: '', legalPersonName: '', registeredAddress: '', registeredRegion: [], address: '',
          recruitmentContact: '', recruitmentContactPhone: '', landlinePhone: '', wechatId: '', contactEmail: '',
          accessibilityTags: [], logoUploaded: false, licenseUploaded: true, licenseName: '营业执照.pdf',
        }}
      />,
    );

    assert.match(markup, /营业执照\.pdf/);
    assert.doesNotMatch(markup, /预览/);
  });
});
