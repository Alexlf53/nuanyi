import assert from 'node:assert/strict';
import {
  validateMiniappAvatarImage,
  validateMiniappCertificationMaterial,
} from '../src/adapters/miniapp-image-upload-format';

const tenMegabytes = 10 * 1024 * 1024;

assert.equal(validateMiniappAvatarImage('avatar.png', tenMegabytes), 'image/png');
assert.throws(() => validateMiniappAvatarImage('avatar.webp', 1024), /JPG、JPEG、PNG/);
assert.throws(() => validateMiniappAvatarImage('avatar.heic', 1024), /JPG、JPEG、PNG/);
assert.throws(() => validateMiniappAvatarImage('avatar.jpg', tenMegabytes + 1), /不能超过 10MB/);

assert.equal(validateMiniappCertificationMaterial('certificate.jpeg', tenMegabytes, false), 'image/jpeg');
assert.throws(() => validateMiniappCertificationMaterial('certificate.webp', 1024, false), /仅支持 JPG、JPEG、PNG/);
assert.throws(() => validateMiniappCertificationMaterial('certificate.pdf', 1024, false), /仅支持 JPG、JPEG、PNG/);
assert.equal(validateMiniappCertificationMaterial('supplementary.pdf', tenMegabytes, true), 'application/pdf');
assert.throws(() => validateMiniappCertificationMaterial('supplementary.webp', 1024, true), /仅支持 JPG、JPEG、PNG 或 PDF/);
assert.throws(() => validateMiniappCertificationMaterial('supplementary.docx', 1024, true), /仅支持 JPG、JPEG、PNG 或 PDF/);
assert.throws(() => validateMiniappCertificationMaterial('supplementary.png', tenMegabytes + 1, true), /不能超过 10MB/);

console.info('miniapp image upload format validation passed');
