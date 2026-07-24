import assert from 'node:assert/strict';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

import { DevMaterialStorageService } from '../src/modules/foundation/files/dev-material-storage.service';

function storageDirectory(service: DevMaterialStorageService): string {
  return (service as unknown as { rootDirectory: string }).rootDirectory;
}

const originalDirectory = process.env.NUNYI_API_DEV_MATERIAL_STORAGE_DIR;

try {
  delete process.env.NUNYI_API_DEV_MATERIAL_STORAGE_DIR;
  assert.equal(
    storageDirectory(new DevMaterialStorageService()),
    resolve(join(homedir(), '.nuanyi', 'dev-materials')),
  );

  process.env.NUNYI_API_DEV_MATERIAL_STORAGE_DIR = '/tmp/nuanyi-custom-materials';
  assert.equal(storageDirectory(new DevMaterialStorageService()), '/tmp/nuanyi-custom-materials');
} finally {
  if (originalDirectory === undefined) {
    delete process.env.NUNYI_API_DEV_MATERIAL_STORAGE_DIR;
  } else {
    process.env.NUNYI_API_DEV_MATERIAL_STORAGE_DIR = originalDirectory;
  }
}

console.log('dev material storage default location verification passed');
