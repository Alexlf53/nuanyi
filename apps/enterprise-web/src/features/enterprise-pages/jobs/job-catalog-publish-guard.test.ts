import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const pagePath = new URL('./job-publish-page.tsx', import.meta.url);
const clientPath = new URL('./job-api-client.ts', import.meta.url);
const formPath = new URL('../jobs-management-board.dialogs.tsx', import.meta.url);

test('发布职位只消费正式三级职位库，不再展示旧标准岗位或手输标题', async () => {
  const [page, client, form] = await Promise.all([
    readFile(pagePath, 'utf8'),
    readFile(clientPath, 'utf8'),
    readFile(formPath, 'utf8'),
  ]);

  assert.match(client, /\/enterprise\/job-catalog\/tree/);
  assert.match(client, /\/enterprise\/job-catalog\/leaves/);
  assert.match(form, /请选择一级 \/ 二级 \/ 三级职位/);
  assert.match(form, /输入关键词匹配三级职位/);
  assert.doesNotMatch(form, /标准岗位/);
  assert.doesNotMatch(form, /name="title"[^>]*rules/);
  assert.doesNotMatch(page, /standard-job-catalog/);
});
