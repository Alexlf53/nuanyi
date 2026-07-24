'use client';

import { Cascader, Space, Typography, type CascaderProps } from 'antd';
import { useEffect, useRef, useState } from 'react';

import { getAdministrativeDivisions } from './administrative-division-api-adapter';
import { EnterpriseErrorToast } from '../../enterprise-shell/enterprise-error-toast';

interface DivisionOption { value: string; label: string; isLeaf: boolean; children?: DivisionOption[] }

export function AdministrativeDivisionCascader({ value, onChange, disabled }: { value?: string[]; onChange?: (value: string[]) => void; disabled?: boolean }) {
  const [options, setOptions] = useState<DivisionOption[]>([]);
  const [codePath, setCodePath] = useState<string[]>();
  const [resolveError, setResolveError] = useState<string>();
  const resolveRequestId = useRef(0);

  useEffect(() => {
    void getAdministrativeDivisions()
      .then(({ items }) => setOptions(items.map((item) => ({ value: item.code, label: item.name, isLeaf: item.level >= 3 }))))
      .catch(() => setResolveError('行政区划加载失败，请稍后重试。'));
  }, []);
  useEffect(() => {
    if (!value?.length || !options.length) return;
    const requestId = ++resolveRequestId.current;
    void resolveNames(value, options)
      .then((resolved) => {
        if (requestId !== resolveRequestId.current) return;
        setCodePath(resolved);
        setResolveError(undefined);
      })
      .catch(() => {
        if (requestId !== resolveRequestId.current) return;
        setResolveError(`当前注册地址无法通过行政区划字典解析：${value.join(' / ')}。请重新选择后保存。`);
      });
  }, [options, value]);

  const loadData: CascaderProps<DivisionOption>['loadData'] = async (selected) => {
    const target = selected.at(-1) as DivisionOption | undefined;
    if (!target || target.isLeaf || target.children) return;
    const { items } = await getAdministrativeDivisions(target.value);
    target.children = items.map((item) => ({ value: item.code, label: item.name, isLeaf: item.level >= 3 }));
    setOptions([...options]);
  };

  return (
    <Space direction="vertical" size={8} style={{ width: '100%' }}>
      <Cascader<DivisionOption> options={options} value={codePath} loadData={loadData} disabled={disabled} placeholder="请选择省 / 市 / 区" onChange={(codes, selected) => {
        const names = (selected as DivisionOption[]).map((item) => item.label);
        if (names.length !== 3) return;
        resolveRequestId.current += 1;
        setCodePath(codes as string[]);
        setResolveError(undefined);
        onChange?.(names);
      }} />
      <EnterpriseErrorToast content={resolveError} />
      {resolveError && value?.length ? <Typography.Text type="secondary">当前注册地址：{value.join(' / ')}</Typography.Text> : null}
    </Space>
  );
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
