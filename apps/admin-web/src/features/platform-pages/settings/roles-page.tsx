'use client';

import { ExportOutlined, PlusOutlined, SearchOutlined, UserSwitchOutlined } from '@ant-design/icons';
import { Button, Card, Col, Form, Input, Row, Select, Space, Table, Tag, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { AdminPageShell } from '../shared/admin-page-shell';
import { AdminTableActionButton, AdminTableActionRow } from '../shared/admin-table-action-row';
import { FilterCard } from '../shared/filter-card';
import { InfoPanel } from '../shared/info-panel';

const { Text } = Typography;

type RoleRow = {
  key: string;
  role: string;
  users: number;
  scope: string;
  permissions: string[];
  updatedAt: string;
};

// 角色和权限摘要只是后台骨架 mock；真实权限码、角色预设和数据范围不得在页面内新增。
const roleRows: RoleRow[] = [
  { key: 'p-1', role: '平台管理员', users: 3, scope: '全局管理', permissions: ['审核', '风控', '配置'], updatedAt: '今天 10:12' },
  { key: 'p-2', role: '审核主管', users: 6, scope: '审核中心', permissions: ['审核', '分配'], updatedAt: '昨天 18:20' },
  { key: 'p-3', role: '运营客服', users: 18, scope: '线索管理', permissions: ['线索', '催办'], updatedAt: '周三 16:45' },
  { key: 'p-4', role: '风控专员', users: 5, scope: '风控中心', permissions: ['复核', '导出'], updatedAt: '周二 11:08' },
  { key: 'p-5', role: '只读观察员', users: 4, scope: '报表查看', permissions: ['查看'], updatedAt: '周一 09:00' },
];

const roleColumns: ColumnsType<RoleRow> = [
  {
    title: '角色',
    dataIndex: 'role',
    render: (role, record) => (
      <Space orientation="vertical" size={0}>
        <Text strong>{role}</Text>
        <Text type="secondary">{record.scope}</Text>
      </Space>
    ),
  },
  { title: '成员数', dataIndex: 'users', render: (users) => `${users} 人` },
  {
    title: '权限摘要',
    dataIndex: 'permissions',
    render: (permissions: string[]) => <Space wrap>{permissions.map((item) => <Tag key={item}>{item}</Tag>)}</Space>,
  },
  { title: '最近调整', dataIndex: 'updatedAt' },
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

export function RolesPage() {
  return (
    <AdminPageShell>
      <Space size={8} wrap>
        <Button icon={<ExportOutlined />}>导出配置</Button>
        <Button type="primary" icon={<PlusOutlined />}>新建角色</Button>
      </Space>
      <FilterCard>
        <Form.Item label="关键词"><Input prefix={<SearchOutlined />} placeholder="角色 / 成员 / 权限" /></Form.Item>
        <Form.Item label="范围"><Select placeholder="全部范围" options={[{ value: 'all', label: '全部范围' }, { value: 'audit', label: '审核中心' }, { value: 'risk', label: '风控中心' }]} /></Form.Item>
        <Form.Item className="admin-filter-actions"><Button type="primary" icon={<SearchOutlined />}>查询</Button></Form.Item>
      </FilterCard>
      <Row gutter={[16, 16]} className="admin-page-fill">
        <Col xs={24} xl={17}>
          <Card title="角色列表" className="admin-fill-card">
            <Table
              columns={roleColumns}
              dataSource={roleRows}
              locale={{ emptyText: '暂无角色配置' }}
              pagination={false}
              size="middle"
            />
          </Card>
        </Col>
        <Col xs={24} xl={7}>
          <InfoPanel
            title="权限检查清单"
            icon={<UserSwitchOutlined />}
            items={[
              { key: 'role-a', title: '最小权限', detail: '角色默认权限应按岗位职责收敛。', tag: <Tag color="blue">原则</Tag> },
              { key: 'role-b', title: '高危操作', detail: '导出、配置、权限调整需要单独确认。', tag: <Tag color="red">高危</Tag> },
              { key: 'role-c', title: '变更留痕', detail: '每次调整都需要写入操作日志。', tag: <Tag>日志</Tag> },
              { key: 'role-d', title: '契约边界', detail: '正式权限码应走公共底座，不在页面新增。', tag: <Tag color="gold">底座</Tag> },
            ]}
          />
        </Col>
      </Row>
    </AdminPageShell>
  );
}
