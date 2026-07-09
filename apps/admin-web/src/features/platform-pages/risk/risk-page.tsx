'use client';

import { ExportOutlined, FilterOutlined, SafetyCertificateOutlined, SearchOutlined } from '@ant-design/icons';
import { Button, Card, Col, Form, Input, Row, Select, Space, Table, Tabs, Tag, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useMemo, useState } from 'react';
import { AdminPageShell } from '../shared/admin-page-shell';
import { AdminTableActionButton, AdminTableActionRow } from '../shared/admin-table-action-row';
import { buildAdminTabItems } from '../shared/admin-tabs';
import { FilterCard } from '../shared/filter-card';
import { InfoPanel } from '../shared/info-panel';

const { Text } = Typography;

type RiskRow = {
  key: string;
  target: string;
  scene: string;
  trigger: string;
  level: string;
  owner: string;
  status: string;
};

type RiskTabKey = 'all' | 'company' | 'job' | 'permission';

// 风控能力后续接入前不伪造验收数据；正式风险结论、等级和状态枚举必须走公共底座/API。
const riskRows: RiskRow[] = [];

const riskColumns: ColumnsType<RiskRow> = [
  {
    title: '风险对象 / 场景',
    dataIndex: 'target',
    render: (target, record) => (
      <Space orientation="vertical" size={0}>
        <Text strong>{target}</Text>
        <Text type="secondary">{record.scene}</Text>
      </Space>
    ),
  },
  { title: '触发原因 / 说明', dataIndex: 'trigger' },
  {
    title: '风险等级',
    dataIndex: 'level',
    render: (level) => <Tag color={level === '高' ? 'red' : level === '中' ? 'gold' : 'green'}>{level}风险</Tag>,
  },
  { title: '处理组 / 负责人', dataIndex: 'owner' },
  {
    title: '状态',
    dataIndex: 'status',
    render: (status) => <Text>{status}</Text>,
  },
  {
    title: '操作',
    key: 'action',
    render: () => (
      <AdminTableActionRow>
        <AdminTableActionButton disabled>查看</AdminTableActionButton>
      </AdminTableActionRow>
    ),
  },
];

const riskTabs: Array<{ key: RiskTabKey; label: string }> = [
  { key: 'all', label: '全部风险' },
  { key: 'company', label: '企业资质' },
  { key: 'job', label: '职位内容' },
  { key: 'permission', label: '权限变更' },
];

function filterRiskRowsByTab(rows: RiskRow[], tabKey: RiskTabKey) {
  if (tabKey === 'company') {
    return rows.filter((row) => row.scene === '企业资质');
  }

  if (tabKey === 'job') {
    return rows.filter((row) => row.scene === '职位审核' || row.scene === '职位内容');
  }

  if (tabKey === 'permission') {
    return rows.filter((row) => row.scene === '权限调整');
  }

  return rows;
}

export function RiskPage() {
  const [activeTabKey, setActiveTabKey] = useState<RiskTabKey>('all');
  const visibleRows = useMemo(() => filterRiskRowsByTab(riskRows, activeTabKey), [activeTabKey]);
  const tabItems = useMemo(
    () =>
      riskTabs.map((tab) => ({
        ...tab,
        count: filterRiskRowsByTab(riskRows, tab.key).length,
      })),
    [],
  );

  return (
    <AdminPageShell>
      <Space size={8} wrap>
        <Button icon={<ExportOutlined />}>导出当前结果</Button>
        <Button type="primary" icon={<SafetyCertificateOutlined />}>规则配置</Button>
      </Space>
      <InfoPanel
        title="风控能力后续接入"
        icon={<SafetyCertificateOutlined />}
        items={[
          { key: 'risk-empty-a', title: '当前状态', detail: '风控中心仅保留页面结构和筛选入口，暂不代表真实风险复核数据。', tag: <Tag color="gold">待接入</Tag> },
          { key: 'risk-empty-b', title: '判断口径', detail: '当前列表只展示样例，不反向推断企业或职位的真实风控结论。', tag: <Tag color="blue">独立模块</Tag> },
          { key: 'risk-empty-c', title: '后续来源', detail: '真实风险事件、等级、处置记录需等待公共底座/API 契约。', tag: <Tag>契约</Tag> },
        ]}
      />
      <Tabs
        activeKey={activeTabKey}
        items={buildAdminTabItems(tabItems)}
        onChange={(key) => setActiveTabKey(key as RiskTabKey)}
      />
      <FilterCard>
        <Form.Item label="关键词"><Input prefix={<SearchOutlined />} placeholder="对象 / 原因 / 处理组" /></Form.Item>
        <Form.Item label="风险等级"><Select placeholder="全部等级" options={[{ value: 'all', label: '全部等级' }, { value: 'high', label: '高风险' }, { value: 'mid', label: '中风险' }]} /></Form.Item>
        <Form.Item className="admin-filter-actions">
          <Space.Compact>
            <Button icon={<FilterOutlined />}>筛选结果</Button>
            <Button type="primary" icon={<SearchOutlined />}>查询</Button>
          </Space.Compact>
        </Form.Item>
      </FilterCard>
      <Row gutter={[16, 16]} className="admin-page-fill">
        <Col xs={24} xl={17}>
          <Card title="风险事件" className="admin-fill-card">
            <Text type="secondary">当前页面仍为风控展示壳，后续真实事件、等级和处置记录以后端契约接入为准。</Text>
            <Table
              columns={riskColumns}
              dataSource={visibleRows}
              locale={{ emptyText: '当前筛选下暂无真实风险事件，可调整关键词或等级后重试。' }}
              pagination={false}
              size="middle"
            />
          </Card>
        </Col>
        <Col xs={24} xl={7}>
          <InfoPanel
            title="风险提醒"
            icon={<SafetyCertificateOutlined />}
            items={[
              { key: 'risk-a', title: '高风险闭环', detail: '高风险事件需要人工结论和处理备注。', tag: <Tag color="red">必填</Tag> },
              { key: 'risk-b', title: '规则变更', detail: '风控规则调整应进入配置审计。', tag: <Tag color="blue">审计</Tag> },
              { key: 'risk-c', title: '误伤复盘', detail: '复核通过的事件需沉淀误伤原因。', tag: <Tag>复盘</Tag> },
              { key: 'risk-d', title: '跨端影响', detail: '风险结论不能直接散落到前端页面规则。', tag: <Tag color="gold">底座</Tag> },
            ]}
          />
        </Col>
      </Row>
    </AdminPageShell>
  );
}
