'use client';

import { useEffect, useState } from 'react';
import {
  FileSearchOutlined,
  LockOutlined,
  PlusOutlined,
  ReloadOutlined,
  SafetyCertificateOutlined,
  TeamOutlined,
  UserAddOutlined,
  UserSwitchOutlined,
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
  Alert,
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
import {
  getEnterpriseAccountLoadErrorMessage,
  getEnterpriseAccounts,
  type EnterpriseAccountRecord,
} from './enterprise-rbac-client';
import { getEnterpriseSessionFromClient, getMockRoleFromPhone } from '../enterprise-session/enterprise-auth-client';

interface AccountRow {
  key: string;
  name: string;
  phone: string;
  role: string;
  scope: string;
  status: string;
  lastActiveAt: string;
}

const accountSummaries = [
  { title: '企业账号', value: 6, suffix: '个', icon: <TeamOutlined /> },
  { title: '管理员', value: 2, suffix: '个', icon: <SafetyCertificateOutlined /> },
  { title: '招聘专员', value: 4, suffix: '个', icon: <UserSwitchOutlined /> },
  { title: '停用账号', value: 1, suffix: '个', icon: <LockOutlined /> },
];

const accountRows: AccountRow[] = [
  {
    key: 'account-1',
    name: '企业管理员',
    phone: '13800000000',
    role: '企业管理员',
    scope: '企业全部数据',
    status: '启用',
    lastActiveAt: '2026-06-26 10:18',
  },
  {
    key: 'account-2',
    name: '企业 HR',
    phone: '13900000000',
    role: '招聘专员',
    scope: '本人负责职位',
    status: '启用',
    lastActiveAt: '2026-06-26 09:42',
  },
  {
    key: 'account-3',
    name: '王主管',
    phone: '13900000001',
    role: '招聘主管',
    scope: '部门职位',
    status: '启用',
    lastActiveAt: '2026-06-25 18:20',
  },
  {
    key: 'account-4',
    name: '陈专员',
    phone: '13900000002',
    role: '招聘专员',
    scope: '本人负责职位',
    status: '待激活',
    lastActiveAt: '尚未登录',
  },
  {
    key: 'account-5',
    name: '历史账号',
    phone: '13900000003',
    role: '招聘专员',
    scope: '本人负责职位',
    status: '停用',
    lastActiveAt: '2026-06-18 14:10',
  },
];

const accountStatusColorMap: Record<string, string> = {
  启用: 'success',
  待激活: 'processing',
  停用: 'default',
};

const accountColumns: TableProps<AccountRow>['columns'] = [
  {
    title: '账号',
    dataIndex: 'name',
    key: 'name',
    width: 160,
    render: (name: string, row: AccountRow) => (
      <Space orientation="vertical" size={2}>
        <Typography.Text strong>{name}</Typography.Text>
        <Typography.Text type="secondary">{row.phone}</Typography.Text>
      </Space>
    ),
  },
  { title: '角色', dataIndex: 'role', key: 'role', width: 140 },
  { title: '数据范围', dataIndex: 'scope', key: 'scope', width: 180 },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    width: 112,
    render: (status: string) => <Tag color={accountStatusColorMap[status]}>{status}</Tag>,
  },
  { title: '最近登录', dataIndex: 'lastActiveAt', key: 'lastActiveAt', width: 168 },
  {
    title: '操作',
    key: 'actions',
    fixed: 'right',
    width: 148,
    render: () => (
      <Space direction="vertical" size={2} className="enterprise-settings-action-stack">
        <Space size={0} wrap={false} className="enterprise-settings-action-row">
          <Button type="link" disabled>编辑</Button>
          <Button type="link" disabled>重置密码</Button>
        </Space>
        <Space size={0} wrap={false} className="enterprise-settings-action-row">
          <Button type="link" danger disabled>停用</Button>
        </Space>
      </Space>
    ),
  },
];

export function AccountsManagementBoard() {
  const [accounts, setAccounts] = useState<AccountRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();

  useEffect(() => {
    void loadAccounts();
  }, []);

  async function loadAccounts() {
    setLoading(true);
    setError(undefined);
    try {
      const session = await getEnterpriseSessionFromClient(getMockRoleFromPhone('13800000000'));
      const items = await getEnterpriseAccounts({ companyId: session.company.id, accountId: session.account.id });
      setAccounts(items.map(toAccountRow));
    } catch (caught) {
      setAccounts(accountRows);
      setError(getEnterpriseAccountLoadErrorMessage(caught instanceof Error ? caught.message : undefined));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageSection
        title="账号管理"
        description="企业管理员维护招聘账号、角色分配和账号启停，HR 账号不具备此入口。"
        primaryAction={{ label: '新增账号', icon: <UserAddOutlined /> }}
        secondaryAction={{ label: '刷新列表', icon: <ReloadOutlined /> }}
      />

      <Row gutter={[16, 16]}>
        {accountSummaries.map((item) => (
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
                    <Form.Item label="账号关键词">
                      <Input placeholder="搜索姓名或手机号" allowClear />
                    </Form.Item>
                  </div>
                  <div className={ENTERPRISE_FILTER_ITEM_CLASS_NAME}>
                    <Form.Item label="角色">
                      <Select
                        placeholder="全部角色"
                        allowClear
                        options={[
                          { value: 'admin', label: '企业管理员' },
                          { value: 'lead', label: '招聘主管' },
                          { value: 'hr', label: '招聘专员' },
                        ]}
                      />
                    </Form.Item>
                  </div>
                  <div className={ENTERPRISE_FILTER_ITEM_CLASS_NAME}>
                    <Form.Item label="账号状态">
                      <Select
                        placeholder="全部状态"
                        allowClear
                        options={[
                          { value: 'enabled', label: '启用' },
                          { value: 'pending', label: '待激活' },
                          { value: 'disabled', label: '停用' },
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

            <Card title="账号列表">
              {error ? (
                <Alert
                  type="warning"
                  showIcon
                  style={{ marginBottom: 16 }}
                  message="账号列表暂不可用"
                  description={error}
                />
              ) : null}
              <Space style={{ marginBottom: 16 }}>
                <Button icon={<ReloadOutlined />} onClick={() => void loadAccounts()}>
                  刷新列表
                </Button>
              </Space>
              <Table
                rowKey="key"
                columns={accountColumns}
                dataSource={accounts}
                loading={loading}
                pagination={{ pageSize: 5, showSizeChanger: false }}
                scroll={{ x: 980 }}
              />
            </Card>
          </Space>
        </Col>

        <Col xs={24} xl={6}>
          <Space orientation="vertical" size={16} style={{ width: '100%' }}>
            <Card title="权限提醒">
              <Space orientation="vertical" size={12} style={{ width: '100%' }}>
                <Flex justify="space-between">
                  <Typography.Text>待激活账号</Typography.Text>
                  <Badge count={1} color="blue" />
                </Flex>
                <Flex justify="space-between">
                  <Typography.Text>本周密码重置</Typography.Text>
                  <Badge count={2} color="orange" />
                </Flex>
                <Flex justify="space-between">
                  <Typography.Text>停用账号</Typography.Text>
                  <Badge count={1} />
                </Flex>
              </Space>
            </Card>

            <Card title="最近操作">
              <Timeline
                items={[
                  { color: 'blue', icon: <PlusOutlined />, content: '新增陈专员账号，等待首次登录。' },
                  { color: 'green', icon: <UserSwitchOutlined />, content: '企业 HR 已分配招聘专员角色。' },
                  { color: 'orange', icon: <LockOutlined />, content: '历史账号已停用并保留操作记录。' },
                ]}
              />
            </Card>
          </Space>
        </Col>
      </Row>
    </Space>
  );
}

function toAccountRow(account: EnterpriseAccountRecord): AccountRow {
  return {
    key: account.accountId,
    name: account.name,
    phone: account.phone,
    role: account.roleName,
    scope: '企业账号',
    status: account.status === 'disabled' ? '停用' : account.status === 'pending' ? '待激活' : '启用',
    lastActiveAt: account.lastActiveAt ?? '尚未登录',
  };
}
