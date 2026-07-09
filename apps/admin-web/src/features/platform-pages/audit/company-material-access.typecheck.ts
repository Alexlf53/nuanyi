import { readFileSync } from 'node:fs';

const companyApiSource = readFileSync(new URL('./company-onboarding-api.ts', import.meta.url), 'utf8');
const detailPageSource = readFileSync(new URL('./company-detail-page.tsx', import.meta.url), 'utf8');
const detailDrawerSource = readFileSync(new URL('./company-detail-drawer.tsx', import.meta.url), 'utf8');
const materialPreviewSource = readFileSync(new URL('../shared/admin-safe-material-preview.tsx', import.meta.url), 'utf8');

[
  'logoMaterialId',
  'businessLicenseMaterialId',
].forEach((requiredToken) => {
  if (!companyApiSource.includes(requiredToken)) {
    throw new Error(`Company onboarding adapter must expose safe material ids instead of direct file URLs: ${requiredToken}`);
  }
});

[
  'AdminSafeMaterialPreview',
  'materialId: company.logoMaterialId',
  'materialId: company.businessLicenseMaterialId',
].forEach((requiredToken) => {
  if (!detailPageSource.includes(requiredToken)) {
    throw new Error(`Company detail page must use controlled material preview: ${requiredToken}`);
  }
  if (!detailDrawerSource.includes(requiredToken)) {
    throw new Error(`Company detail drawer must use controlled material preview: ${requiredToken}`);
  }
});

[
  'logoUrl',
  'businessLicenseFileUrl',
  'fileUrl',
].forEach((forbiddenToken) => {
  if (detailPageSource.includes(forbiddenToken)) {
    throw new Error(`Company detail page must not open private file links directly: ${forbiddenToken}`);
  }
  if (detailDrawerSource.includes(forbiddenToken)) {
    throw new Error(`Company detail drawer must not open private file links directly: ${forbiddenToken}`);
  }
});

if (!materialPreviewSource.includes('buildAdminMaterialAccessHref(materialId)')) {
  throw new Error('Company material access must stay behind admin safe material preview route.');
}
