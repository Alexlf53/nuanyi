'use client';

import { Cascader, type CascaderProps } from 'antd';
import { useEffect, useState } from 'react';

import { getAdministrativeDivisions } from './administrative-division-api-adapter';

interface DivisionOption { value: string; label: string; isLeaf: boolean; children?: DivisionOption[] }

export function AdministrativeDivisionCascader({ value, onChange, disabled }: { value?: string[]; onChange?: (value: string[]) => void; disabled?: boolean }) {
  const [options, setOptions] = useState<DivisionOption[]>([]);
  const [codePath, setCodePath] = useState<string[]>();

  useEffect(() => { void getAdministrativeDivisions().then(({ items }) => setOptions(items.map((item) => ({ value: item.code, label: item.name, isLeaf: item.level >= 3 })))); }, []);
  useEffect(() => {
    if (!value?.length || !options.length) return;
    void resolveNames(value, options).then(setCodePath).catch(() => setCodePath(undefined));
  }, [options, value]);

  const loadData: CascaderProps<DivisionOption>['loadData'] = async (selected) => {
    const target = selected.at(-1) as DivisionOption | undefined;
    if (!target || target.isLeaf || target.children) return;
    const { items } = await getAdministrativeDivisions(target.value);
    target.children = items.map((item) => ({ value: item.code, label: item.name, isLeaf: item.level >= 3 }));
    setOptions([...options]);
  };

  return <Cascader<DivisionOption> options={options} value={codePath} loadData={loadData} disabled={disabled} placeholder="请选择省 / 市 / 区" onChange={(codes, selected) => {
    setCodePath(codes as string[]);
    onChange?.((selected as DivisionOption[]).map((item) => item.label));
  }} />;
}

async function resolveNames(names: string[], roots: DivisionOption[]) {
  const result: string[] = [];
  let options = roots;
  for (const name of names) {
    const current = options.find((item) => item.label === name);
    if (!current) throw new Error('旧行政区划无法解析');
    result.push(current.value);
    if (result.length < names.length) {
      if (!current.children) {
        const { items } = await getAdministrativeDivisions(current.value);
        current.children = items.map((item) => ({ value: item.code, label: item.name, isLeaf: item.level >= 3 }));
      }
      options = current.children;
    }
  }
  return result;
}
