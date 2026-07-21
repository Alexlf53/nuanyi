import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const adapter = readFileSync(join(root, 'src/features/enterprise-pages/company/company-album-api-adapter.ts'), 'utf8');
const board = readFileSync(join(root, 'src/features/enterprise-pages/company-album-board.tsx'), 'utf8');
const page = readFileSync(join(root, 'src/app/(enterprise)/company/album/page.tsx'), 'utf8');

assert.match(adapter, /requestEnterpriseApiData/);
assert.match(adapter, /requestEnterpriseApiFile/);
assert.match(adapter, /readCompanyAlbumPreview/);
assert.match(adapter, /requestEnterpriseApiData<PrepareCompanyAlbumUploadResultDto>/);
assert.match(adapter, /prepared\.uploadUrl/);
assert.match(adapter, /request\.upload\.onprogress/);
assert.match(adapter, /reorderCompanyAlbum/);
assert.match(board, /maxItems = 12/);
assert.match(board, /maxFileSizeBytes = 10 \* 1024 \* 1024/);
assert.match(board, /readCompanyAlbumPreview\(item\.readUrl\)/);
assert.match(board, /URL\.revokeObjectURL/);
assert.doesNotMatch(board, /src=\{item\.readUrl\}/);
assert.match(board, /uploadCompanyAlbumFile/);
assert.match(board, /uploadProgress/);
assert.doesNotMatch(board, /materials\/dev/);
assert.match(page, /CompanyAlbumBoard/);
console.log('enterprise company album management verification passed');
