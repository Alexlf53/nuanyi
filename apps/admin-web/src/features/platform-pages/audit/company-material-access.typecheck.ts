import { readFileSync } from 'node:fs';

const companyApiSource = readFileSync(new URL('./company-onboarding-api.ts', import.meta.url), 'utf8');
const previewSource = readFileSync(new URL('./company-audit-image-preview.tsx', import.meta.url), 'utf8');
const detailPageSource = readFileSync(new URL('./company-detail-page.tsx', import.meta.url), 'utf8');
const detailDrawerSource = readFileSync(new URL('./company-detail-drawer.tsx', import.meta.url), 'utf8');

['logoMaterialId', 'businessLicenseMaterialId'].forEach((requiredToken) => {
  if (!companyApiSource.includes(requiredToken)) {
    throw new Error(`Company onboarding adapter must retain controlled material id: ${requiredToken}`);
  }
});

[
  'buildAdminMaterialAccessHref',
  'requestAdminResponse',
  'requireAdminBearer: true',
  'URL.createObjectURL',
  '<Image',
].forEach((requiredToken) => {
  if (!previewSource.includes(requiredToken)) {
    throw new Error(`Company image preview must use the controlled admin material path: ${requiredToken}`);
  }
});

['materialId={company.logoMaterialId}', 'materialId={company.businessLicenseMaterialId}'].forEach((requiredToken) => {
  if (!detailPageSource.includes(requiredToken) || !detailDrawerSource.includes(requiredToken)) {
    throw new Error(`Company detail surfaces must pass controlled material ids: ${requiredToken}`);
  }
});

['company.logoUrl', 'company.businessLicenseUrl'].forEach((forbiddenToken) => {
  if (detailPageSource.includes(forbiddenToken) || detailDrawerSource.includes(forbiddenToken)) {
    throw new Error(`Company detail must not preview raw file URL: ${forbiddenToken}`);
  }
});
