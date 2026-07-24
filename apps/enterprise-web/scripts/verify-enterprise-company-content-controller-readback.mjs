import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const profileBoard = readFileSync(join(root, 'src/features/enterprise-pages/company-profile-board.tsx'), 'utf8');
const profileFlow = readFileSync(join(root, 'src/features/enterprise-pages/company/use-company-onboarding-flow.ts'), 'utf8');
const profilePage = readFileSync(join(root, 'src/app/(enterprise)/company/profile/page.tsx'), 'utf8');
const albumBoard = readFileSync(join(root, 'src/features/enterprise-pages/company-album-board.tsx'), 'utf8');
const albumPage = readFileSync(join(root, 'src/app/(enterprise)/company/album/page.tsx'), 'utf8');

assert.match(profileBoard, /EnterprisePermissionCode\.CompanyEdit/);
assert.match(profileBoard, /canEdit=\{canEdit\}/);
assert.match(profileBoard, /onFinish=\{canEdit && !isReadOnly \? handleSubmit : undefined\}/);
assert.match(profileBoard, /const shouldKeepContentVisible = true/);
assert.match(profileFlow, /catch \{\n        if \(ignore\) \{\n          return;\n        \}\n        setLoadError/);
assert.doesNotMatch(profileFlow, /catch \{[\s\S]{0,180}resetToNotSubmitted\(\)/);
assert.match(profileFlow, /const refreshedState = await getCurrentCompanyProfile/);
assert.match(profilePage, /CompanyProfileBoard session=\{session\}/);

assert.match(albumPage, /session\.permissions\.includes\(EnterprisePermissionCode\.CompanyEdit\)/);
assert.match(albumBoard, /interface CompanyAlbumBoardProps \{\n  canEdit: boolean;/);
assert.match(albumBoard, /if \(!canEdit\) return Upload\.LIST_IGNORE/);
assert.match(albumBoard, /if \(!canEdit \|\| !sourceId/);
assert.match(albumBoard, /enterprise-company-album-upload-tile/);
assert.match(albumBoard, /\{!canEdit \? <Alert type="info" showIcon message="当前账号仅可查看公司相册" \/> : null\}/);
assert.match(albumBoard, /draggable=\{canEdit && !deletingId && !savingOrder\}/);
assert.match(albumBoard, /enterprise-company-album-delete/);

console.log('enterprise company content controller readback verification passed');
