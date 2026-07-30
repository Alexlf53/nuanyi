import assert from 'node:assert/strict';
import test from 'node:test';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import {
  createTalentJobSearchActionColumn,
  createTalentKeywordSearchActionColumn,
} from './talent-search-action-columns';

test('全量人才搜索提供查看简历操作按钮', () => {
  const openDetailCalls: string[] = [];
  const actionColumn = createTalentKeywordSearchActionColumn((candidateId) => openDetailCalls.push(candidateId));

  const markup = renderToStaticMarkup(
    actionColumn.render?.(undefined, { candidateId: 'candidate-1' }, 0) as ReactNode,
  );

  assert.match(markup, /查看简历/);
  assert.deepEqual(openDetailCalls, []);
});

test('职位人才推荐提供查看简历操作按钮且不再渲染加入待定', () => {
  const openDetailCalls: string[] = [];
  const actionColumn = createTalentJobSearchActionColumn((candidateId) => openDetailCalls.push(candidateId));

  const markup = renderToStaticMarkup(
    actionColumn.render?.(undefined, { candidateId: 'candidate-2' }, 0) as ReactNode,
  );

  assert.match(markup, /查看简历/);
  assert.doesNotMatch(markup, /加入待定/);
  assert.deepEqual(openDetailCalls, []);
});
