import assert from 'node:assert/strict';
import test from 'node:test';

import { resolveAdministrativeDivisionNamePath } from './administrative-division-cascader';

test('loads every missing level before returning a Cascader code path', async () => {
  const roots = [{ value: '12', label: '天津市', isLeaf: false }];
  const result = await resolveAdministrativeDivisionNamePath(
    ['天津市', '市辖区', '和平区'],
    roots,
    async (parentCode) => ({
      items: parentCode === '12'
        ? [{ code: '1201', name: '市辖区', level: 2 }]
        : [{ code: '120101', name: '和平区', level: 3 }],
    }),
  );

  assert.deepEqual(result.codePath, ['12', '1201', '120101']);
  assert.equal(result.optionsChanged, true);
});
