'use client';

import { useEffect, useState } from 'react';
import {
  AuditOutlined,
  CheckCircleOutlined,
  FileSearchOutlined,
  LockOutlined,
  PlusOutlined,
  ReloadOutlined,
  SafetyCertificateOutlined,
  SettingOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import {
  Badge,
  Button,
  Card,
  Col,
  Flex,
  Form,
  Input,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Timeline,
  Typography,
  type TableProps,
} from 'antd';

import { PageSection } from './page-section';
import {
  ENTERPRISE_FILTER_ACTIONS_CLASS_NAME,
  ENTERPRISE_FILTER_ITEM_CLASS_NAME,
  ENTERPRISE_FILTER_ITEM_WIDE_CLASS_NAME,
  joinEnterpriseFilterClassNames,
} from './filters/enterprise-filter-layout';
import { EnterpriseSearchCard } from './filters/enterprise-search-card';
import { resolveEnterpriseSettingsActionPermission } from './enterprise-action-permission-facade';
import { getEnterpriseRbacPendingMessage, listEnterpriseRolesFromApi } from './enterprise-rbac-client';

interface RoleRow {
  key: string;
  name: string;
  users: number;
  menuScope: string;
  dataScope: string;
  status: string;
  updatedAt: string;
}

const roleSummaries = [
  { title: '角色总数', value: 4, suffix: '个', icon: <SettingOutlined /> },
  { title: '已分配账号', value: 6, suffix: '个', icon: <TeamOutlined /> },
  { title: '菜单权限组', value: 7, suffix: '组', icon: <SafetyCertificateOutlined /> },
  { title: '待复核变更', value: 1, suffix: '项', icon: <AuditOutlined /> },
];

const roleRows: RoleRow[] = [
  {
    key: 'role-1',
    name: '企业管理员',
    users: 2,
    menuScope: '全部菜单',
    dataScope: '企业全部数据',
    status: '启用',
    updatedAt: '2026-06-26 10:18',
  },
  {
    key: 'role-2',
    name: '招聘主管',
    users: 1,
    menuScope: '业务菜单 + 团队数据',
    dataScope: '部门职位',
    status: '启用',
    updatedAt: '2026-06-25 18:20',
  },
  {
    key: 'role-3',
    name: '招聘专员',
    users: 3,
    menuScope: '职位/简历/面试',
    dataScope: '本人负责职位',
    status: '启用',
    updatedAt: '2026-06-25 15:08',
  },
  {
    key: 'role-4',
    name: '只读观察员',
    users: 0,
    menuScope: '工作台/简历只读',
    dataScope: '企业全部数据',
    status: '停用',
    updatedAt: '2026-06-18 14:10',
  },
  {
    key: 'role-5',
    name: '外部协作',
    users: 0,
    menuScope: '面试日程只读',
    dataScope: '指定职位',
    status: '草稿',
    updatedAt: '2026-06-17 09:30',
  },
];

const roleStatusColorMap: Record<string, string> = {
  启用: 'success',
  停用: 'default',
  草稿: 'processing',
};

const roleEditPermission = resolveEnterpriseSettingsActionPermission({ disabledReason: getEnterpriseRbacPendingMessage() });
const roleAssignPermission = resolveEnterpriseSettingsActionPermission({ disabledReason: getEnterpriseRbacPendingMessage() });
const roleDisablePermission = resolveEnterpriseSettingsActionPermission({ disabledReason: getEnterpriseRbacPendingMessage() });

const roleColumns: TableProps<RoleRow>['columns'] = [
  {
    title: '角色',
    dataIndex: 'name',
    key: 'name',
    width: 168,
    render: (name: string, row: RoleRow) => (
      <Space orientation="vertical" size={2}>
        <Typography.Text strong>{name}</Typography.Text>
        <Typography.Text type="secondary">{row.users} 个账号</Typography.Text>
      </Space>
    ),
  },
  { title: '菜单范围', dataIndex: 'menuScope', key: 'menuScope', width: 210 },
  { title: '数据范围', dataIndex: 'dataScope', key: 'dataScope', width: 180 },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    width: 112,
    render: (status: string) => <Tag color={roleStatusColorMap[status]}>{status}</Tag>,
  },
  { title: '更新时间', dataIndex: 'updatedAt', key: 'updatedAt', width: 168 },
  {
    title: '操作',
    key: 'actions',
    fixed: 'right',
    width: 148,
    render: () => (
      <Space direction="vertical" size={2} className="enterprise-settings-action-stack">
        <Space size={0} wrap={false} className="enterprise-settings-action-row">
          <Button type="link" disabled title={roleEditPermission.disabledReason}>编辑</Button>
          <Button type="link" disabled title={roleAssignPermission.disabledReason}>分配权限</Button>
        </Space>
        <Space size={0} wrap={false} className="enterprise-settings-action-row">
          <Button type="link" danger disabled title={roleDisablePermission.disabledReason}>停用</Button>
        </Space>
      </Space>
    ),
  },
];

export function RolesManagementBoard() {
  const [rows, setRows] = useState<RoleRow[]>(roleRows);

  useEffect(() => {
    void listEnterpriseRolesFromApi()
      .then((items) => {
        if (items.length > 0) {
          setRows(items.map((item) => ({
            key: item.roleId,
            name: item.roleName,
            users: item.memberCount,
            menuScope: item.menuScopeLabel,
            dataScope: item.dataScopeLabel,
            status: item.statusLabel,
            updatedAt: item.updatedAtLabel,
          })));
        }
      })
      .catch(() => undefined);
  }, []);

  return (
    <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageSection
        title="角色管理"
        description="维护企业端角色、菜单入口和数据范围配置，确保招聘协作按职责分工。"
        primaryAction={{ label: '新增角色', icon: <PlusOutlined /> }}
        secondaryAction={{ label: '权限预览', icon: <FileSearchOutlined /> }}
      />

      <Row gutter={[16, 16]}>
        {roleSummaries.map((item) => (
          <Col key={item.title} xs={24} md={12} xl={6}>
            <Card>
              <Statistic title={item.title} value={item.value} suffix={item.suffix} prefix={item.icon} />
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={18}>
          <Space orientation="vertical" size={16} style={{ width: '100%' }}>
            <EnterpriseSearchCard>
                  <div className={joinEnterpriseFilterClassNames(ENTERPRISE_FILTER_ITEM_CLASS_NAME, ENTERPRISE_FILTER_ITEM_WIDE_CLASS_NAME)}>
                    <Form.Item label="角色关键词">
                      <Input placeholder="搜索角色名称或权限范围" allowClear />
                    </Form.Item>
                  </div>
                  <div className={ENTERPRISE_FILTER_ITEM_CLASS_NAME}>
                    <Form.Item label="角色状态">
                      <Select
                        placeholder="全部状态"
                        allowClear
                        options={[
                          { value: 'enabled', label: '启用' },
                          { value: 'disabled', label: '停用' },
                          { value: 'draft', label: '草稿' },
                        ]}
                      />
                    </Form.Item>
                  </div>
                  <div className={ENTERPRISE_FILTER_ITEM_CLASS_NAME}>
                    <Form.Item label="数据范围">
                      <Select
                        placeholder="全部范围"
                        allowClear
                        options={[
                          { value: 'company', label: '企业全部数据' },
                          { value: 'department', label: '部门职位' },
                          { value: 'self', label: '本人负责职位' },
                          { value: 'assigned', label: '指定职位' },
                        ]}
                      />
                    </Form.Item>
                  </div>
                  <div className={ENTERPRISE_FILTER_ACTIONS_CLASS_NAME}>
                    <Form.Item label=" ">
                      <Space>
                        <Button type="primary" icon={<FileSearchOutlined />}>
                          查询
                        </Button>
                        <Button icon={<ReloadOutlined />}>重置</Button>
                      </Space>
                    </Form.Item>
                  </div>
            </EnterpriseSearchCard>

            <Card title="角色列表">
              <Table
                rowKey="key"
                columns={roleColumns}
                dataSource={rows}
                pagination={{ pageSize: 5, showSizeChanger: false }}
                scroll={{ x: 1058 }}
              />
            </Card>
          </Space>
        </Col>

        <Col xs={24} xl={6}>
          <Space orientation="vertical" size={16} style={{ width: '100%' }}>
            <Card title="权限复核">
              <Space orientation="vertical" size={12} style={{ width: '100%' }}>
                <Flex justify="space-between">
                  <Typography.Text>草稿角色</Typography.Text>
                  <Badge count={1} color="blue" />
                </Flex>
                <Flex justify="space-between">
                  <Typography.Text>待复核变更</Typography.Text>
                  <Badge count={1} color="orange" />
                </Flex>
                <Flex justify="space-between">
                  <Typography.Text>停用角色</Typography.Text>
                  <Badge count={1} />
                </Flex>
              </Space>
            </Card>

            <Card title="最近操作">
              <Timeline
                items={[
                  { color: 'green', icon: <CheckCircleOutlined />, content: '招聘专员角色已同步菜单权限。' },
                  { color: 'blue', icon: <SafetyCertificateOutlined />, content: '招聘主管新增部门数据范围。' },
                  { color: 'orange', icon: <LockOutlined />, content: '外部协作角色仍为草稿，未分配账号。' },
                ]}
              />
            </Card>
          </Space>
        </Col>
      </Row>
    </Space>
  );
}
