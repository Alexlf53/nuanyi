import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const pagePath = new URL('./job-publish-page.tsx', import.meta.url);
const clientPath = new URL('./job-api-client.ts', import.meta.url);
const formPath = new URL('../jobs-management-board.dialogs.tsx', import.meta.url);
const pickerPath = new URL('./job-catalog-title-picker.tsx', import.meta.url);
const stylesPath = new URL('../../../app/globals.css', import.meta.url);
const salaryPath = new URL('./job-salary-range-fields.tsx', import.meta.url);

test('发布职位只消费正式三级职位库，不再展示旧标准岗位或手输标题', async () => {
  const [page, client, form, picker, styles, salary] = await Promise.all([
    readFile(pagePath, 'utf8'),
    readFile(clientPath, 'utf8'),
    readFile(formPath, 'utf8'),
    readFile(pickerPath, 'utf8'),
    readFile(stylesPath, 'utf8'),
    readFile(salaryPath, 'utf8'),
  ]);

  assert.match(client, /\/enterprise\/job-catalog\/tree/);
  assert.match(client, /\/enterprise\/job-catalog\/leaves/);
  assert.match(form, /JobCatalogTitlePicker/);
  assert.match(form, /label="职位标题"\s*name="jobCatalogLeafId"/);
  assert.doesNotMatch(form, /name="jobCatalogLeafId"\s*hidden/);
  assert.doesNotMatch(form, /标准岗位/);
  assert.doesNotMatch(form, /name="title"[^>]*rules/);
  assert.doesNotMatch(page, /standard-job-catalog/);
  assert.match(picker, /Cascader\.Panel/);
  assert.match(picker, /输入关键词匹配三级职位/);
  assert.match(picker, /input\.onSearch\?\.\(value\)/);
  assert.match(picker, /input\.onInputChange\?\.\(value\)/);
  assert.match(picker, /input\.onChange\?\.\(leafId\)/);
  assert.match(picker, /inputChanged/);
  assert.doesNotMatch(picker, /onFocus/);
  assert.match(picker, /setOpen\(true\)/);
  assert.match(picker, /item\.name/);
  assert.doesNotMatch(picker, /item\.level1Name/);
  assert.match(form, /<Col xs=\{24\} md=\{8\}>/);
  assert.match(form, /onInputChange/);
  assert.match(styles, /\.enterprise-job-catalog-title-picker-popup \.ant-cascader-menu/);
  assert.match(styles, /height: 320px/);
  assert.match(styles, /\.enterprise-job-publish-page \{[\s\S]*?max-width: 960px/);
  assert.match(form, /<Row gutter=\{12\}>/);
  assert.match(salary, /<Row gutter=\{12\} align="bottom">/);
  assert.equal((salary.match(/<Col xs=\{24\} md=\{6\}>/g) ?? []).length, 4);
  assert.match(salary, /<Radio value=\{true\}>面议<\/Radio>\s*<Radio value=\{false\}>薪资：<\/Radio>/);
  assert.match(salary, /justifyContent: 'space-between'/);
  assert.doesNotMatch(salary, /label="最低薪资"/);
  assert.doesNotMatch(salary, /label="最高薪资"/);
  assert.doesNotMatch(salary, /label="薪数"/);
});
