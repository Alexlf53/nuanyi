import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const miniappRoot = fileURLToPath(new URL('..', import.meta.url));
const repoRoot = join(miniappRoot, '..', '..');
const readMiniapp = (path: string) => readFileSync(join(miniappRoot, path), 'utf8');
const readRepo = (path: string) => readFileSync(join(repoRoot, path), 'utf8');

const adapterSource = readMiniapp('src/adapters/miniapp-administrative-division-api.ts');
const sharedContractSource = readRepo('packages/shared-kernel/src/contracts/administrative-division.ts');
const sharedEnumSource = readRepo('packages/shared-kernel/src/enums/administrative-division.ts');
const apiControllerSource = readRepo('apps/api/src/modules/foundation/dictionaries/administrative-division.controller.ts');

assert.match(adapterSource, /from ['"]@nuanyi\/shared-kernel['"]/, 'administrative division adapter must consume shared-kernel DTOs');
assert.match(adapterSource, /AdministrativeDivisionDto/, 'adapter must use the formal division DTO');
assert.match(adapterSource, /AdministrativeDivisionListDto/, 'adapter must use the formal division list DTO');
assert.match(adapterSource, /\/api\/v1\/dictionaries\/administrative-divisions/, 'adapter must use the public dictionary route');
assert.match(adapterSource, /parentCode/, 'adapter must support the parentCode child-list query');
assert.match(adapterSource, /parentCode\?\.trim\(\)/, 'adapter must normalize the optional parentCode at the transport boundary');
assert.match(adapterSource, /preserveErrorMessage:\s*true/, 'adapter must preserve formal API failure messages');
assert.doesNotMatch(adapterSource, /高德|amap|gaode|pca-code|行政区划.*\[|fallback|fixture|mock|localStorage|storage/i, 'adapter must not add a map provider, local dataset, fallback, or cache');
assert.match(adapterSource, /return unwrapAdministrativeDivisions\(response\)\.items/, 'adapter must return API items without local filtering or synthesis');

assert.match(sharedContractSource, /code:\s*string;[\s\S]*name:\s*string;[\s\S]*level:\s*AdministrativeDivisionLevel;[\s\S]*parentCode\?:\s*string/, 'shared DTO must expose stable code/name/level/parentCode');
assert.match(sharedEnumSource, /Province\s*=\s*1[\s\S]*City\s*=\s*2[\s\S]*District\s*=\s*3/, 'shared contract must define the three administrative division levels');
assert.match(apiControllerSource, /@Controller\(['"]dictionaries\/administrative-divisions['"]\)[\s\S]*@Get\(\)/, 'API must expose the public administrative division read route');

console.info('miniapp administrative division source verification passed');
