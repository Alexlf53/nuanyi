import { strict as assert } from 'node:assert';

import { createLoginSubmitGate } from '../../src/features/admin-auth/login-submit-gate';

async function flushMicrotasks() {
  await Promise.resolve();
  await Promise.resolve();
}

async function testDuplicateSubmitsAreIgnored() {
  const gate = createLoginSubmitGate();
  let attempts = 0;
  let resolveSubmit!: () => void;
  const firstSubmit = gate.run(async () => {
    attempts += 1;
    await new Promise<void>((resolve) => {
      resolveSubmit = resolve;
    });
  });

  await flushMicrotasks();
  const secondSubmit = gate.run(async () => {
    attempts += 1;
  });

  assert.equal(await secondSubmit, false);
  assert.equal(attempts, 1);
  assert.equal(gate.isSubmitting(), true);

  resolveSubmit();
  assert.equal(await firstSubmit, true);
  assert.equal(gate.isSubmitting(), true);
}

async function testFailedSubmitRestoresGate() {
  const gate = createLoginSubmitGate();
  let attempts = 0;

  await assert.rejects(
    gate.run(async () => {
      attempts += 1;
      throw new Error('登录失败');
    }),
    /登录失败/u,
  );

  assert.equal(gate.isSubmitting(), false);
  assert.equal(
    await gate.run(async () => {
      attempts += 1;
    }),
    true,
  );
  assert.equal(attempts, 2);
}

async function main() {
  await testDuplicateSubmitsAreIgnored();
  await testFailedSubmitRestoresGate();

  console.log('admin login loading focused test passed');
}

void main();
