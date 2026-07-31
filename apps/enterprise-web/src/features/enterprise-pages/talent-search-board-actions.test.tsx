import assert from 'node:assert/strict';
import test from 'node:test';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import {
  createTalentJobSearchActionColumn,
  createTalentKeywordSearchActionColumn,
} from './talent-search-action-columns';
import { createTalentJobSearchColumns } from './talent-job-search/talent-job-search-board';
import { createTalentKeywordSearchColumns } from './talent-keyword-search/talent-keyword-search-board';

test('全量人才搜索提供查看简历操作按钮', () => {
  const openDetailCalls: string[] = [];
  const actionColumn = createTalentKeywordSearchActionColumn((candidateId) => openDetailCalls.push(candidateId));

  const markup = renderToStaticMarkup(
    actionColumn.render?.(undefined, { candidateId: 'candidate-1' }, 0) as ReactNode,
  );

  assert.match(markup, /查看简历/);
  assert.deepEqual(openDetailCalls, []);
});

test('职位人才推荐只提供查看简历操作按钮', () => {
  const openDetailCalls: string[] = [];
  const actionColumn = createTalentJobSearchActionColumn((candidateId) => openDetailCalls.push(candidateId));

  const markup = renderToStaticMarkup(
    actionColumn.render?.(undefined, { candidateId: 'candidate-2' }, 0) as ReactNode,
  );

  assert.match(markup, /查看简历/);
  assert.deepEqual(openDetailCalls, []);
});

test('人才搜索列表仅展示需要的字段', () => {
  const onOpenDetail = () => undefined;
  const keywordTitles = createTalentKeywordSearchColumns({ sort: 'match', onOpenDetail }).map((column) => column.title);
  const jobTitles = createTalentJobSearchColumns({ sort: 'match', onOpenDetail }).map((column) => column.title);

  assert.deepEqual(keywordTitles, ['候选人', '学历', '工作年限', '期望薪资', '简历更新时间', '操作']);
  assert.deepEqual(jobTitles, ['候选人', '学历', '工作年限', '简历更新时间', '操作']);
});
