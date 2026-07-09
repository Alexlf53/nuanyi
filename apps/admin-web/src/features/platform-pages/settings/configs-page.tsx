'use client';

import { ExportOutlined, SearchOutlined, SettingOutlined } from '@ant-design/icons';
import { Badge, Button, Card, Col, Form, Input, Row, Select, Space, Table, Tag, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { AdminPageShell } from '../shared/admin-page-shell';
import { AdminTableActionButton, AdminTableActionRow } from '../shared/admin-table-action-row';
import { FilterCard } from '../shared/filter-card';
import { InfoPanel } from '../shared/info-panel';

const { Text } = Typography;

type ConfigRow = {
  key: string;
  name: string;
  module: string;
  value: string;
  owner: string;
  status: string;
};

// 配置项和启用状态仅为 UI mock；正式系统配置契约后续应由公共底座/API 承接。
const configRows: ConfigRow[] = [
  {
    key: 'c-onboarding-third-party-verification',
    name: '企业入驻第三方认证',
    module: '企业入驻审核',
    value: 'enableThirdPartyVerification：关闭（P0 默认关闭）',
    owner: '审核主管',
    status: '关闭',
  },
  {
    key: 'c-onboarding-platform-audit',
    name: '企业入驻平台审核',
    module: '企业入驻审核',
    value: 'enablePlatformAudit：开启，平台继续人工审核',
    owner: '审核主管',
    status: '启用',
  },
  { key: 'c-1', name: '审核 SLA', module: '审核中心', value: '24 小时内处理', owner: '审核主管', status: '启用' },
  { key: 'c-2', name: '线索催办阈值', module: '简历匹配线索', value: '48 小时未反馈', owner: '运营主管', status: '启用' },
  { key: 'c-3', name: '高风险复核', module: '风控中心', value: '人工二次确认', owner: '风控主管', status: '启用' },
  { key: 'c-4', name: '导出水印', module: '系统安全', value: '操作者 + 时间', owner: '平台管理员', status: '启用' },
  { key: 'c-5', name: '通知模板巡检', module: '消息通知', value: '每周检查', owner: '运营主管', status: '待检查' },
];

const configColumns: ColumnsType<ConfigRow> = [
  {
    title: '配置项 / 模块',
    dataIndex: 'name',
    render: (name, record) => (
      <Space orientation="vertical" size={0}>
        <Text strong>{name}</Text>
        <Text type="secondary">{record.module}</Text>
      </Space>
    ),
  },
  { title: '当前值 / 说明', dataIndex: 'value' },
  { title: '负责人', dataIndex: 'owner' },
  {
    title: '状态',
    dataIndex: 'status',
    render: (status) => <Badge status={status === '启用' ? 'success' : status === '关闭' ? 'default' : 'warning'} text={status} />,
  },
  {
    title: '操作',
    key: 'action',
    render: () => (
      <AdminTableActionRow>
        <AdminTableActionButton>查看</AdminTableActionButton>
        <AdminTableActionButton>配置</AdminTableActionButton>
      </AdminTableActionRow>
    ),
  },
];

export function ConfigsPage() {
  return (
    <AdminPageShell>
      <Space size={8} wrap>
        <Button icon={<ExportOutlined />}>导出当前结果</Button>
        <Button type="primary" icon={<SettingOutlined />}>新增配置项</Button>
      </Space>
      <FilterCard>
        <Form.Item label="关键词"><Input prefix={<SearchOutlined />} placeholder="配置项 / 模块 / 负责人 / 当前值" /></Form.Item>
        <Form.Item label="模块"><Select placeholder="全部模块" options={[{ value: 'all', label: '全部模块' }, { value: 'audit', label: '审核中心' }, { value: 'risk', label: '风控中心' }, { value: 'security', label: '系统安全' }]} /></Form.Item>
        <Form.Item className="admin-filter-actions"><Button type="primary" icon={<SearchOutlined />}>查询</Button></Form.Item>
      </FilterCard>
      <Row gutter={[16, 16]} className="admin-page-fill">
        <Col xs={24} xl={17}>
          <Card title="配置列表" className="admin-fill-card">
            <Text type="secondary">当前展示的是平台侧可见配置样例，真实启用与生效边界以后端配置契约为准。</Text>
            <Table
              columns={configColumns}
              dataSource={configRows}
              locale={{ emptyText: '当前筛选下暂无系统配置，可调整关键词或模块后重试。' }}
              pagination={false}
              size="middle"
            />
          </Card>
        </Col>
        <Col xs={24} xl={7}>
          <InfoPanel
            title="配置检查清单"
            icon={<SettingOutlined />}
            items={[
              { key: 'cfg-a', title: '影响范围', detail: '影响审核、风控、导出的配置优先先看当前值说明。', tag: <Tag color="red">高危</Tag> },
              { key: 'cfg-b', title: '说明口径', detail: '当前值应优先解释是否启用，而不是堆实现细节。', tag: <Tag color="blue">文案</Tag> },
              { key: 'cfg-c', title: '默认边界', detail: '默认配置应跟随后端基础模块沉淀。', tag: <Tag color="gold">底座</Tag> },
              { key: 'cfg-d', title: '变更留痕', detail: '配置修改需要保留前后值。', tag: <Tag>日志</Tag> },
            ]}
          />
        </Col>
      </Row>
    </AdminPageShell>
  );
}
