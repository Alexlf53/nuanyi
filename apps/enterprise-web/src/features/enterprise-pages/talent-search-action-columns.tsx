'use client';

import React from 'react';
import { Button } from 'antd';
import type { ColumnsType } from 'antd/es/table';

export interface TalentActionRow {
  candidateId: string;
}

export function createTalentKeywordSearchActionColumn<Row extends TalentActionRow>(
  onOpenDetail: (candidateId: string) => void,
): ColumnsType<Row>[number] {
  return {
    title: '操作',
    key: 'actions',
    width: 112,
    render: (_, row) => <Button type="link" onClick={() => onOpenDetail(row.candidateId)}>查看简历</Button>,
  };
}

export function createTalentJobSearchActionColumn<Row extends TalentActionRow>(
  onOpenDetail: (candidateId: string) => void,
): ColumnsType<Row>[number] {
  return {
    title: '操作',
    key: 'actions',
    fixed: 'right',
    width: 144,
    render: (_, row) => <Button type="link" onClick={() => onOpenDetail(row.candidateId)}>查看简历</Button>,
  };
}
