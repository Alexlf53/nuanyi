import assert from 'node:assert/strict';
import { readWorkspaceFile } from './support/source-test-support';

function runSmokeRunnerContract() {
  const smokeSource = readWorkspaceFile('apps/api/scripts/demo-flow-after-empty-reset-smoke.ts');

  for (const snippet of [
    'admin company onboarding list empty',
    'enterprise submit onboarding',
    'admin company onboarding list pending',
    'admin approve onboarding',
    'enterprise onboarding current approved',
    'enterprise create draft',
    'enterprise submit job audit',
    'admin job audit list pending',
    'admin approve job audit',
    'miniapp public list visible',
    'miniapp public detail visible',
    "NUNYI_API_DISABLE_DEFAULT_DEV_SEED: '1'",
    "NUNYI_API_DEV_SEED_DISABILITY_CERTIFICATION: '0'",
    'rejectReason',
    '注意：这是演示主链路 smoke，不代表生产化闭环。',
  ]) {
    assert.equal(smokeSource.includes(snippet), true, `flow smoke source must include ${snippet}`);
  }

  assert.equal(
    smokeSource.includes('detail.rejectReason'),
    false,
    'miniapp public detail smoke should not read rejectReason from public DTO',
  );
}

function runPackageScriptContract() {
  const packageJson = readWorkspaceFile('apps/api/package.json');

  assert.equal(
    packageJson.includes('"smoke:demo-flow-after-empty-reset": "tsx scripts/demo-flow-after-empty-reset-smoke.ts"'),
    true,
  );
}

function main() {
  runSmokeRunnerContract();
  runPackageScriptContract();
  console.log('demo flow after empty reset smoke runner contract passed');
}

void main();
