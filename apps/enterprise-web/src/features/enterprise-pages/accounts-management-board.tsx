'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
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
  Modal,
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
import { EnterpriseRoleCode } from '@nuanyi/shared-kernel';

import { PageSection } from './page-section';
import { EnterpriseAccountRoleDialogRequestGuard } from './account-role-dialog-request-guard';
import { EnterpriseAccessRecoveryActions } from '../enterprise-shell/access-recovery-actions';
import {
  ENTERPRISE_FILTER_ACTIONS_CLASS_NAME,
  ENTERPRISE_FILTER_ITEM_CLASS_NAME,
  ENTERPRISE_FILTER_ITEM_WIDE_CLASS_NAME,
  joinEnterpriseFilterClassNames,
} from './filters/enterprise-filter-layout';
import { EnterpriseSearchCard } from './filters/enterprise-search-card';
import {
  createEnterpriseAccount,
  enterpriseAccountUiContract,
  getEnterpriseAccountLoadErrorMessage,
  getEnterpriseAccountRoleSaveErrorMessage,
  getEnterpriseAccountRoles,
  getEnterpriseAccountRoleWriteLimitHint,
  getEnterpriseAccounts,
  getEnterpriseRbacSession,
  getEnterpriseRoles,
  replaceEnterpriseAccountRoles,
  type EnterpriseAccountRecord,
  type EnterpriseRoleRecord,
} from './enterprise-rbac-client';
import { resolveEnterpriseSettingsActionPermission } from './enterprise-action-permission-facade';

interface AccountRow {
  key: string;
  name: string;
  phone: string;
  roles: Array<{
    roleId: string;
    roleName: string;
    status: 'enabled' | 'disabled';
    protected: boolean;
    scopeLabel: string;
  }>;
  scope: string;
  status: string;
  lastActiveAt: string;
}

interface CreateAccountValues {
  name: string;
  phone: string;
  roleCode: EnterpriseRoleCode;
}

interface RoleFormValues {
  roleIds?: string[];
}

interface AccountFilterValues {
  keyword?: string;
}

const accountStatusColorMap: Record<string, string> = {
  启用: 'success',
  待激活: 'processing',
  停用: 'default',
};

const DEFAULT_ACCOUNT_FILTER_VALUES: AccountFilterValues = {};

export function AccountsManagementBoard() {
  const [rawAccounts, setRawAccounts] = useState<AccountRow[]>([]);
  const [accountFilters, setAccountFilters] = useState<AccountFilterValues>(DEFAULT_ACCOUNT_FILTER_VALUES);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string>();
  const [createForm] = Form.useForm<CreateAccountValues>();
  const [filterForm] = Form.useForm<AccountFilterValues>();
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [roleSaving, setRoleSaving] = useState(false);
  const [roleLoading, setRoleLoading] = useState(false);
  const [roleError, setRoleError] = useState<string>();
  const [editingAccount, setEditingAccount] = useState<AccountRow>();
  const [roleOptions, setRoleOptions] = useState<EnterpriseRoleRecord[]>([]);
  const [roleForm] = Form.useForm<RoleFormValues>();
  const roleDialogRequestGuardRef = useRef(new EnterpriseAccountRoleDialogRequestGuard());
  const settingsActionPermission = useMemo(
    () => resolveEnterpriseSettingsActionPermission({ permissions: getEnterpriseRbacSession().permissions }),
    [],
  );
  const accounts = useMemo(() => applyAccountFilters(rawAccounts, accountFilters), [rawAccounts, accountFilters]);
  const accountSummaries = useMemo(() => [
    { title: '企业账号', value: accounts.length, suffix: '个', icon: <TeamOutlined /> },
    { title: '管理员', value: accounts.filter((account) => account.roles.some((role) => role.roleName === '企业管理员')).length, suffix: '个', icon: <SafetyCertificateOutlined /> },
    { title: '招聘专员', value: accounts.filter((account) => account.roles.some((role) => role.roleName === '招聘专员')).length, suffix: '个', icon: <UserSwitchOutlined /> },
    { title: '停用账号', value: accounts.filter((account) => account.status === '停用').length, suffix: '个', icon: <LockOutlined /> },
  ], [accounts]);
  const accountReminderItems = useMemo(() => [
    { label: '待激活账号', count: accounts.filter((account) => account.status === '待激活').length, color: 'blue' },
    { label: '未绑定角色', count: accounts.filter((account) => account.roles.length === 0).length, color: 'gold' },
    { label: '停用账号', count: accounts.filter((account) => account.status === '停用').length },
  ], [accounts]);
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
    {
      title: '角色',
      dataIndex: 'roles',
      key: 'roles',
      width: 220,
      render: (roles: AccountRow['roles']) => (
        <Space size={[4, 4]} wrap>
          {roles.length === 0 ? (
            <Tag>未绑定角色</Tag>
          ) : roles.map((role) => (
            <Tag key={role.roleId} color={role.status === 'disabled' ? 'default' : 'blue'}>
              {role.roleName}{role.status === 'disabled' ? '（停用）' : ''}
            </Tag>
          ))}
        </Space>
      ),
    },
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
      render: (_: unknown, row: AccountRow) => (
        <Space direction="vertical" size={2} className="enterprise-settings-action-stack">
          <Space size={0} wrap={false} className="enterprise-settings-action-row">
            <Button
              type="link"
              disabled={!settingsActionPermission.enabled || !enterpriseAccountUiContract.assignRole.available}
              onClick={() => void openRoleModal(row)}
            >
              编辑
            </Button>
            <Button type="link" disabled={!settingsActionPermission.enabled || !enterpriseAccountUiContract.resetPassword.available}>重置密码</Button>
          </Space>
          <Space size={0} wrap={false} className="enterprise-settings-action-row">
            <Button type="link" danger disabled={!settingsActionPermission.enabled || !enterpriseAccountUiContract.disable.available}>停用</Button>
          </Space>
        </Space>
      ),
    },
  ];

  useEffect(() => {
    void loadAccounts();
  }, []);

  async function loadAccounts() {
    setLoading(true);
    setError(undefined);
    try {
      const items = await getEnterpriseAccounts(getEnterpriseRbacSession());
      const rows = items.map(toAccountRow);
      setRawAccounts(rows);
      return rows;
    } catch (caught) {
      setRawAccounts([]);
      setError(getEnterpriseAccountLoadErrorMessage(caught));
      return [];
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateAccount(values: CreateAccountValues) {
    setCreating(true);
    setCreateError(undefined);
    try {
      await createEnterpriseAccount(values, getEnterpriseRbacSession());
      await loadAccounts();
      createForm.resetFields();
      setCreateOpen(false);
    } catch (caught) {
      setCreateError(getEnterpriseAccountLoadErrorMessage(caught));
    } finally {
      setCreating(false);
    }
  }

  async function openRoleModal(account: AccountRow) {
    const request = roleDialogRequestGuardRef.current.open(account.key);
    setEditingAccount(account);
    setRoleModalOpen(true);
    setRoleLoading(true);
    setRoleError(undefined);
    roleForm.resetFields();
    try {
      const session = getEnterpriseRbacSession();
      const [roles, accountRoles] = await Promise.all([
        getEnterpriseRoles(session),
        getEnterpriseAccountRoles(account.key, session),
      ]);
      if (!roleDialogRequestGuardRef.current.isCurrent(request)) {
        return;
      }
      setRoleOptions(roles);
      roleForm.setFieldsValue({ roleIds: accountRoles.map((role) => role.roleId) });
    } catch (caught) {
      if (!roleDialogRequestGuardRef.current.isCurrent(request)) {
        return;
      }
      setRoleOptions([]);
      setRoleError(getEnterpriseAccountRoleSaveErrorMessage(caught));
    } finally {
      if (roleDialogRequestGuardRef.current.isCurrent(request)) {
        setRoleLoading(false);
      }
    }
  }

  async function handleSaveRoles(values: RoleFormValues) {
    const request = roleDialogRequestGuardRef.current.current();
    if (!request) {
      return;
    }

    setRoleSaving(true);
    setRoleError(undefined);
    try {
      await replaceEnterpriseAccountRoles(
        { accountId: request.accountId, roleIds: values.roleIds ?? [] },
        getEnterpriseRbacSession(),
      );
      if (!roleDialogRequestGuardRef.current.isCurrent(request)) {
        return;
      }
      const [nextAccounts, nextAccountRoles] = await Promise.all([
        loadAccounts(),
        getEnterpriseAccountRoles(request.accountId, getEnterpriseRbacSession()),
      ]);
      if (!roleDialogRequestGuardRef.current.isCurrent(request)) {
        return;
      }
      const nextEditingAccount = nextAccounts.find((account) => account.key === request.accountId);
      if (nextEditingAccount) {
        setEditingAccount(nextEditingAccount);
      }
      roleForm.setFieldsValue({ roleIds: nextAccountRoles.map((role) => role.roleId) });
    } catch (caught) {
      if (roleDialogRequestGuardRef.current.isCurrent(request)) {
        setRoleError(getEnterpriseAccountRoleSaveErrorMessage(caught));
      }
    } finally {
      if (roleDialogRequestGuardRef.current.isCurrent(request)) {
        setRoleSaving(false);
      }
    }
  }

  return (
    <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageSection
        title="账号管理"
        description="企业管理员维护招聘账号、角色分配和账号启停，HR 账号不具备此入口。"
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
            <EnterpriseSearchCard<AccountFilterValues>
              form={filterForm}
              initialValues={DEFAULT_ACCOUNT_FILTER_VALUES}
              onFinish={(values) => {
                setAccountFilters(values);
              }}
            >
                  <div className={joinEnterpriseFilterClassNames(ENTERPRISE_FILTER_ITEM_CLASS_NAME, ENTERPRISE_FILTER_ITEM_WIDE_CLASS_NAME)}>
                    <Form.Item<AccountFilterValues> name="keyword" label="账号关键词">
                      <Input placeholder="搜索姓名或手机号" allowClear />
                    </Form.Item>
                  </div>
                  <div className={ENTERPRISE_FILTER_ACTIONS_CLASS_NAME}>
                    <Form.Item label=" ">
                      <Space>
                        <Button type="primary" icon={<FileSearchOutlined />} htmlType="submit">
                          查询
                        </Button>
                        <Button
                          icon={<ReloadOutlined />}
                          onClick={() => {
                            filterForm.resetFields();
                            setAccountFilters(DEFAULT_ACCOUNT_FILTER_VALUES);
                          }}
                        >
                          重置
                        </Button>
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
                  description={
                    <Space orientation="vertical" size={8}>
                      <Typography.Text>{error}</Typography.Text>
                      <EnterpriseAccessRecoveryActions />
                    </Space>
                  }
                />
              ) : null}
              <Space style={{ marginBottom: 16 }}>
                <Button type="primary" icon={<UserAddOutlined />} onClick={() => {
                  setCreateError(undefined);
                  setCreateOpen(true);
                }} disabled={!settingsActionPermission.enabled}>
                  新增账号
                </Button>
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
                {accountReminderItems.map((item) => (
                  <Flex key={item.label} justify="space-between">
                    <Typography.Text>{item.label}</Typography.Text>
                    <Badge count={item.count} color={item.color} />
                  </Flex>
                ))}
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
      <Modal
        title="新增账号"
        open={createOpen}
        confirmLoading={creating}
        onCancel={() => {
          if (!creating) {
            setCreateOpen(false);
            setCreateError(undefined);
          }
        }}
        onOk={() => void createForm.submit()}
        destroyOnClose
      >
        {createError ? <Alert type="error" showIcon message="新增账号失败" description={createError} style={{ marginBottom: 16 }} /> : null}
        <Form form={createForm} layout="vertical" onFinish={(values) => void handleCreateAccount(values)}>
          <Form.Item name="name" label="姓名" rules={[{ required: true, message: '请输入姓名' }]}>
            <Input placeholder="请输入员工姓名" />
          </Form.Item>
          <Form.Item name="phone" label="手机号" rules={[{ required: true, message: '请输入手机号' }]}>
            <Input placeholder="请输入手机号" />
          </Form.Item>
          <Form.Item name="roleCode" label="角色" rules={[{ required: true, message: '请选择角色' }]}>
            <Select
              placeholder="请选择角色"
              options={[
                { value: EnterpriseRoleCode.Admin, label: '企业管理员' },
                { value: EnterpriseRoleCode.Hr, label: '招聘专员' },
                { value: EnterpriseRoleCode.Readonly, label: '只读观察员' },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>
      <Modal
        title={editingAccount ? `编辑角色：${editingAccount.name}` : '编辑角色'}
        open={roleModalOpen}
        confirmLoading={roleSaving}
        okText="保存角色"
        cancelText="取消"
        onCancel={() => {
          if (!roleSaving) {
            roleDialogRequestGuardRef.current.close();
            setRoleModalOpen(false);
            setEditingAccount(undefined);
            setRoleError(undefined);
            roleForm.resetFields();
          }
        }}
        onOk={() => void roleForm.submit()}
        okButtonProps={{ disabled: !settingsActionPermission.enabled }}
        destroyOnClose
      >
        {roleError ? <Alert type="error" showIcon message="角色保存失败" description={roleError} style={{ marginBottom: 16 }} /> : null}
        <Form form={roleForm} layout="vertical" onFinish={(values) => void handleSaveRoles(values)}>
          {editingAccount ? (
            <Space direction="vertical" size={8} style={{ width: '100%', marginBottom: 16 }}>
              <Typography.Text strong>当前角色读回</Typography.Text>
              <Space size={[4, 4]} wrap>
                {editingAccount.roles.length === 0 ? (
                  <Tag>未绑定角色</Tag>
                ) : editingAccount.roles.map((role) => (
                  <Tag key={role.roleId} color={role.status === 'disabled' ? 'default' : 'blue'}>
                    {role.roleName}{role.status === 'disabled' ? '（停用）' : ''}
                  </Tag>
                ))}
              </Space>
              <Typography.Text type="secondary">
                数据范围：{editingAccount.roles.length === 0 ? '未绑定角色' : editingAccount.roles.map((role) => role.scopeLabel || '未配置范围').join(' / ')}
              </Typography.Text>
            </Space>
          ) : null}
          <Form.Item
            name="roleIds"
            label="绑定角色"
            extra={`${getEnterpriseAccountRoleWriteLimitHint()} 清空后保存表示解绑当前角色。`}
          >
            <Select
              mode="multiple"
              loading={roleLoading}
              allowClear
              placeholder="请选择角色"
              options={roleOptions.map((role) => ({
                value: role.roleId,
                label: role.status === 'disabled' ? `${role.roleName}（停用）` : role.roleName,
              }))}
            />
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  );
}

function toAccountRow(account: EnterpriseAccountRecord): AccountRow {
  return {
    key: account.accountId,
    name: account.name,
    phone: account.phone,
    roles: account.roles,
    scope: account.roles.length === 0 ? '未绑定角色' : account.roles.map((role) => role.scopeLabel || '未配置范围').join(' / '),
    status: account.status === 'disabled' ? '停用' : account.status === 'pending' ? '待激活' : '启用',
    lastActiveAt: account.lastActiveAt ?? '尚未登录',
  };
}

function applyAccountFilters(accounts: AccountRow[], filters: AccountFilterValues) {
  const keyword = filters.keyword?.trim();
  if (!keyword) {
    return accounts;
  }

  return accounts.filter((account) => [account.name, account.phone].some((value) => value.includes(keyword)));
}
