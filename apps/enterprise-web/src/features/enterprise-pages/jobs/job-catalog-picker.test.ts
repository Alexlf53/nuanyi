import assert from 'node:assert/strict';
import test from 'node:test';

import {
  buildJobCatalogCascaderOptions,
  findJobCatalogPath,
  findJobCatalogLeaf,
  formatJobCatalogLeafPath,
  splitJobCatalogSearchHighlight,
} from './job-catalog-picker';

const tree = {
  categories: [
    {
      name: '物流/仓储',
      categories: [
        {
          name: '配送理货',
          leaves: [{ id: 'leaf-driver', name: '驾驶员' }],
        },
      ],
    },
  ],
};

test('职位库三级树只允许叶子职位作为选择值', () => {
  assert.deepEqual(buildJobCatalogCascaderOptions(tree), [
    {
      label: '物流/仓储',
      value: '物流/仓储',
      children: [
        {
          label: '配送理货',
          value: '物流/仓储/配送理货',
          children: [{ label: '驾驶员', value: 'leaf-driver', isLeaf: true }],
        },
      ],
    },
  ]);
});

test('职位库搜索结果展示完整三级路径并能定位叶子', () => {
  const leaf = findJobCatalogLeaf(tree, 'leaf-driver');
  assert.deepEqual(leaf, { id: 'leaf-driver', name: '驾驶员' });
  assert.equal(formatJobCatalogLeafPath({ ...leaf!, level1Name: '物流/仓储', level2Name: '配送理货' }), '物流/仓储 / 配送理货 / 驾驶员');
});

test('编辑职位按叶子 id 回显完整三级路径', () => {
  assert.deepEqual(findJobCatalogPath(tree, 'leaf-driver'), ['物流/仓储', '物流/仓储/配送理货', 'leaf-driver']);
});

test('关键词搜索仅高亮三级职位名称中的命中部分', () => {
  assert.deepEqual(splitJobCatalogSearchHighlight('产品产品经理', '产品'), [
    { text: '产品', matched: true },
    { text: '产品', matched: true },
    { text: '经理', matched: false },
  ]);
});
