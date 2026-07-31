'use client';

import { Cascader, Space, Typography, type CascaderProps } from 'antd';
import { useEffect, useRef, useState } from 'react';

import { getAdministrativeDivisions } from './administrative-division-api-adapter';
import { EnterpriseErrorToast } from '../../enterprise-shell/enterprise-error-toast';

interface DivisionOption { value: string; label: string; isLeaf: boolean; children?: DivisionOption[] }

export function shouldResolveAdministrativeDivisionPath(
  valueKey: string | undefined,
  resolvedValueKey: string | undefined,
  hasOptions: boolean,
) {
  return Boolean(valueKey && hasOptions && valueKey !== resolvedValueKey);
}

export function AdministrativeDivisionCascader({ value, onChange, disabled }: { value?: string[]; onChange?: (value: string[]) => void; disabled?: boolean }) {
  const [options, setOptions] = useState<DivisionOption[]>([]);
  const [codePath, setCodePath] = useState<string[]>();
  const [resolveError, setResolveError] = useState<string>();
  const resolveRequestId = useRef(0);
  const resolvedValueKeyRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    void getAdministrativeDivisions()
      .then(({ items }) => setOptions(items.map((item) => ({ value: item.code, label: item.name, isLeaf: item.level >= 3 }))))
      .catch(() => setResolveError('行政区划加载失败，请稍后重试。'));
  }, []);
  useEffect(() => {
    if (!value?.length) {
      if (resolvedValueKeyRef.current) {
        resolveRequestId.current += 1;
        resolvedValueKeyRef.current = undefined;
        setCodePath(undefined);
        setResolveError(undefined);
      }
      return;
    }
    const valueKey = value.join('|');
    if (!shouldResolveAdministrativeDivisionPath(valueKey, resolvedValueKeyRef.current, options.length > 0)) return;
    const requestId = ++resolveRequestId.current;
    void resolveAdministrativeDivisionNamePath(value, options)
      .then(({ codePath, optionsChanged }) => {
        if (requestId !== resolveRequestId.current) return;
        if (optionsChanged) {
          setOptions([...options]);
        }
        setCodePath(codePath);
        resolvedValueKeyRef.current = valueKey;
        setResolveError(undefined);
      })
      .catch(() => {
        if (requestId !== resolveRequestId.current) return;
        resolvedValueKeyRef.current = valueKey;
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
        resolvedValueKeyRef.current = names.join('|');
        setResolveError(undefined);
        onChange?.(names);
      }} />
      <EnterpriseErrorToast content={resolveError} />
      {resolveError && value?.length ? <Typography.Text type="secondary">当前注册地址：{value.join(' / ')}</Typography.Text> : null}
    </Space>
  );
}

export async function resolveAdministrativeDivisionNamePath(
  names: string[],
  roots: DivisionOption[],
  loadChildren: (parentCode: string) => ReturnType<typeof getAdministrativeDivisions> = getAdministrativeDivisions,
) {
  const result: string[] = [];
  let options = roots;
  let optionsChanged = false;
  for (const name of names) {
    const current = options.find((item) => item.label === name);
    if (!current) throw new Error('旧行政区划无法解析');
    result.push(current.value);
    if (result.length < names.length) {
      if (!current.children) {
        const { items } = await loadChildren(current.value);
        current.children = items.map((item) => ({ value: item.code, label: item.name, isLeaf: item.level >= 3 }));
        optionsChanged = true;
      }
      options = current.children;
    }
  }
  return { codePath: result, optionsChanged };
}
