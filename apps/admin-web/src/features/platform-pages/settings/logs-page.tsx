'use client';

import { ExportOutlined, HistoryOutlined, ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import { Button, Card, Col, Form, Input, Row, Select, Space, Table, Tag, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { AdminPageShell } from '../shared/admin-page-shell';
import { AdminTableActionButton, AdminTableActionRow } from '../shared/admin-table-action-row';
import { FilterCard } from '../shared/filter-card';
import { InfoPanel } from '../shared/info-panel';

const { Text } = Typography;

type LogRow = {
  key: string;
  actor: string;
  action: string;
  module: string;
  target: string;
  result: string;
  time: string;
};

// 操作日志只做展示，不承载业务判断；真实审计字段和保留周期以后端公共能力为准。
const logRows: LogRow[] = [
  { key: 'g-1', actor: '平台管理员', action: '调整角色权限', module: '角色权限', target: '审核主管', result: '成功', time: '今天 10:12' },
  { key: 'g-2', actor: '审核主管', action: '分配审核任务', module: '审核中心', target: '残疾证审核 A-1024', result: '成功', time: '今天 09:48' },
  { key: 'g-3', actor: '运营客服', action: '线索催办', module: '线索管理', target: '线索 L-2048', result: '成功', time: '昨天 17:20' },
  { key: 'g-4', actor: '风控专员', action: '风险复核', module: '风控中心', target: '云舟科技', result: '待确认', time: '昨天 15:42' },
  { key: 'g-5', actor: '平台管理员', action: '更新通知模板', module: '系统配置', target: '审核通过通知', result: '成功', time: '周三 11:18' },
];

const logColumns: ColumnsType<LogRow> = [
  {
    title: '操作者 / 模块',
    dataIndex: 'actor',
    render: (actor, record) => (
      <Space orientation="vertical" size={0}>
        <Text strong>{actor}</Text>
        <Text type="secondary">{record.module}</Text>
      </Space>
    ),
  },
  {
    title: '操作 / 对象',
    dataIndex: 'action',
    render: (action, record) => (
      <Space orientation="vertical" size={0}>
        <Text strong>{action}</Text>
        <Text type="secondary">{record.target}</Text>
      </Space>
    ),
  },
  {
    title: '结果',
    dataIndex: 'result',
    render: (result) => <Tag color={result === '成功' ? 'green' : 'gold'}>{result}</Tag>,
  },
  { title: '时间', dataIndex: 'time' },
  {
    title: '操作',
    key: 'action',
    render: () => (
      <AdminTableActionRow>
        <AdminTableActionButton>查看详情</AdminTableActionButton>
      </AdminTableActionRow>
    ),
  },
];

export function LogsPage() {
  return (
    <AdminPageShell>
      <Space size={8} wrap>
        <Button icon={<ExportOutlined />}>导出当前结果</Button>
        <Button type="primary" icon={<ReloadOutlined />}>重新拉取</Button>
      </Space>
      <FilterCard>
        <Form.Item label="关键词"><Input prefix={<SearchOutlined />} placeholder="按操作者、操作或对象筛选" /></Form.Item>
        <Form.Item label="模块"><Select placeholder="全部模块" options={[{ value: 'all', label: '全部模块' }, { value: 'audit', label: '审核中心' }, { value: 'lead', label: '线索管理' }, { value: 'risk', label: '风控中心' }]} /></Form.Item>
        <Form.Item label="结果"><Select placeholder="全部结果" options={[{ value: 'all', label: '全部结果' }, { value: 'success', label: '成功' }, { value: 'pending', label: '待确认' }]} /></Form.Item>
        <Form.Item className="admin-filter-actions"><Button type="primary" icon={<SearchOutlined />}>查询</Button></Form.Item>
      </FilterCard>
      <Row gutter={[16, 16]} className="admin-page-fill">
        <Col xs={24} xl={17}>
          <Card title="日志列表" className="admin-fill-card">
            <Text type="secondary">当前展示最近 5 条操作日志样例，正式查询范围与导出能力以后端审计能力为准。</Text>
            <Table
              columns={logColumns}
              dataSource={logRows}
              locale={{ emptyText: '当前筛选下暂无操作日志，可调整关键词、模块或结果后重试。' }}
              pagination={false}
              size="middle"
            />
          </Card>
        </Col>
        <Col xs={24} xl={7}>
          <InfoPanel
            title="审计提醒"
            icon={<HistoryOutlined />}
            items={[
              { key: 'log-a', title: '高危操作', detail: '权限、导出和配置变更必须可追溯。', tag: <Tag color="red">重点</Tag> },
              { key: 'log-b', title: '查询留痕', detail: '涉及敏感材料查看应记录用途。', tag: <Tag color="blue">审计</Tag> },
              { key: 'log-c', title: '展示边界', detail: '操作日志只做审计展示，不能反向驱动业务状态。', tag: <Tag color="gold">边界</Tag> },
              { key: 'log-d', title: '保留周期', detail: '正式周期以后端配置为准。', tag: <Tag>配置</Tag> },
            ]}
          />
        </Col>
      </Row>
    </AdminPageShell>
  );
}
