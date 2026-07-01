'use client';

import { ExportOutlined, FilterOutlined, SafetyCertificateOutlined, SearchOutlined } from '@ant-design/icons';
import { Badge, Button, Card, Col, Form, Input, Row, Select, Space, Table, Tabs, Tag, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useMemo, useState } from 'react';
import { AdminPageShell } from '../shared/admin-page-shell';
import { buildAdminTabItems } from '../shared/admin-tabs';
import { FilterCard } from '../shared/filter-card';
import { InfoPanel } from '../shared/info-panel';
import { PageHeaderBlock } from '../shared/page-header-block';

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

// 风险等级和处理状态仅为展示型 mock；正式风控结论和状态枚举必须走公共底座。
const riskRows: RiskRow[] = [
  { key: 'r-1', target: '云舟科技', scene: '企业资质', trigger: '联系人与证照信息不一致', level: '高', owner: '风控一组', status: '待复核' },
  { key: 'r-2', target: '客服主管职位', scene: '职位审核', trigger: '薪资描述缺少结算周期', level: '中', owner: '内容审核', status: '待处理' },
  { key: 'r-3', target: '投递线索 L-2048', scene: '线索跟进', trigger: '短时间重复投递', level: '中', owner: '运营客服', status: '观察中' },
  { key: 'r-4', target: '惠通人力', scene: '企业资质', trigger: '授权书即将过期', level: '低', owner: '审核二组', status: '提醒中' },
  { key: 'r-5', target: '系统配置', scene: '权限调整', trigger: '高权限角色变更', level: '高', owner: '平台管理员', status: '需确认' },
];

const riskColumns: ColumnsType<RiskRow> = [
  {
    title: '风险对象',
    dataIndex: 'target',
    render: (target, record) => (
      <Space orientation="vertical" size={0}>
        <Text strong>{target}</Text>
        <Text type="secondary">{record.scene}</Text>
      </Space>
    ),
  },
  { title: '触发原因', dataIndex: 'trigger' },
  {
    title: '等级',
    dataIndex: 'level',
    render: (level) => <Tag color={level === '高' ? 'red' : level === '中' ? 'gold' : 'green'}>{level}风险</Tag>,
  },
  { title: '处理组', dataIndex: 'owner' },
  {
    title: '状态',
    dataIndex: 'status',
    render: (status) => <Badge status="warning" text={status} />,
  },
  {
    title: '操作',
    key: 'action',
    render: () => <Space><Button type="link">查看</Button><Button type="link">复核</Button></Space>,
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
      <PageHeaderBlock
        eyebrow="风控中心"
        title="风险事件列表"
        description="集中查看企业、职位、线索和权限相关风险。此处只展示平台端风控后台的 UI 结构。"
        actions={[
          <Button key="export" icon={<ExportOutlined />}>导出事件</Button>,
          <Button key="rule" type="primary" icon={<SafetyCertificateOutlined />}>规则配置</Button>,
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
        <Form.Item><Button icon={<FilterOutlined />}>筛选</Button></Form.Item>
        <Form.Item><Button type="primary" icon={<SearchOutlined />}>查询</Button></Form.Item>
      </FilterCard>
      <Row gutter={[16, 16]} className="admin-page-fill">
        <Col xs={24} xl={17}>
          <Card title="风险事件" className="admin-fill-card">
            <Table columns={riskColumns} dataSource={visibleRows} pagination={false} size="middle" />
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
