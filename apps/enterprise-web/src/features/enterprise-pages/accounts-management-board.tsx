'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  FileSearchOutlined,
  ReloadOutlined,
  UserAddOutlined,
} from '@ant-design/icons';
import {
  Button,
  Card,
  Form,
  Input,
  Modal,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  Alert,
  type TableProps,
} from 'antd';
import { EnterpriseRoleCode, type EnterpriseRbacAccountStatus } from '@nuanyi/shared-kernel';

import { EnterpriseAccountRoleDialogRequestGuard } from './account-role-dialog-request-guard';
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
  type EnterpriseAccountListQuery,
  type EnterpriseAccountRecord,
  type EnterpriseRbacPagination,
  type EnterpriseRoleRecord,
} from './enterprise-rbac-client';
import { resolveEnterpriseSettingsActionPermission } from './enterprise-action-permission-facade';
import { useEnterpriseListRequestSequence } from './list-request-sequence';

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
  status?: EnterpriseRbacAccountStatus;
}

const accountStatusColorMap: Record<string, string> = {
  启用: 'success',
  待激活: 'processing',
  停用: 'default',
};

const DEFAULT_ACCOUNT_FILTER_VALUES: AccountFilterValues = {};
const INITIAL_ACCOUNT_QUERY: EnterpriseAccountListQuery = { page: 1, pageSize: 10 };

export function AccountsManagementBoard() {
  const [accounts, setAccounts] = useState<AccountRow[]>([]);
  const submittedQueryRef = useRef<EnterpriseAccountListQuery>(INITIAL_ACCOUNT_QUERY);
  const [pageInfo, setPageInfo] = useState<EnterpriseRbacPagination>({
    ...INITIAL_ACCOUNT_QUERY,
    totalItems: 0,
    totalPages: 0,
  });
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
  const { beginRequest, invalidate, isLatestRequest } = useEnterpriseListRequestSequence();
  const settingsActionPermission = useMemo(
    () => resolveEnterpriseSettingsActionPermission({ permissions: getEnterpriseRbacSession().permissions }),
    [],
  );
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
      width: 96,
      render: (_: unknown, row: AccountRow) => (
        <Button
          type="link"
          disabled={!settingsActionPermission.enabled || !enterpriseAccountUiContract.assignRole.available}
          onClick={() => void openRoleModal(row)}
        >
          编辑
        </Button>
      ),
    },
  ];

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) void loadAccounts(INITIAL_ACCOUNT_QUERY);
    });
    return () => {
      active = false;
      invalidate();
    };
  }, [invalidate]);

  function updateSubmittedQuery(query: EnterpriseAccountListQuery) {
    submittedQueryRef.current = query;
  }

  async function loadAccounts(query: EnterpriseAccountListQuery = submittedQueryRef.current) {
    const requestId = beginRequest();
    updateSubmittedQuery(query);
    setLoading(true);
    setError(undefined);
    try {
      const result = await getEnterpriseAccounts(query, getEnterpriseRbacSession());
      if (!isLatestRequest(requestId)) return [];
      const rows = result.items.map(toAccountRow);
      setAccounts(rows);
      setPageInfo(result.pagination);
      return rows;
    } catch (caught) {
      if (!isLatestRequest(requestId)) return [];
      setAccounts([]);
      setPageInfo((current) => ({ ...current, totalItems: 0, totalPages: 0 }));
      setError(getEnterpriseAccountLoadErrorMessage(caught));
      return [];
    } finally {
      if (isLatestRequest(requestId)) setLoading(false);
    }
  }

  async function handleCreateAccount(values: CreateAccountValues) {
    setCreating(true);
    setCreateError(undefined);
    try {
      await createEnterpriseAccount(values, getEnterpriseRbacSession());
      await loadAccounts(submittedQueryRef.current);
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
        getEnterpriseRoles({ page: 1, pageSize: 100 }, session),
        getEnterpriseAccountRoles(account.key, session),
      ]);
      if (!roleDialogRequestGuardRef.current.isCurrent(request)) {
        return;
      }
      setRoleOptions(roles.items);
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
        loadAccounts(submittedQueryRef.current),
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
      <EnterpriseSearchCard<AccountFilterValues>
        form={filterForm}
        initialValues={DEFAULT_ACCOUNT_FILTER_VALUES}
        onFinish={(values) => void loadAccounts({
          keyword: values.keyword,
          status: values.status,
          page: 1,
          pageSize: INITIAL_ACCOUNT_QUERY.pageSize,
        })}
      >
                  <div className={joinEnterpriseFilterClassNames(ENTERPRISE_FILTER_ITEM_CLASS_NAME, ENTERPRISE_FILTER_ITEM_WIDE_CLASS_NAME)}>
                    <Form.Item<AccountFilterValues> name="keyword" label="账号关键词">
                      <Input placeholder="搜索姓名或手机号" allowClear />
                    </Form.Item>
                  </div>
                  <div className={ENTERPRISE_FILTER_ITEM_CLASS_NAME}>
                    <Form.Item<AccountFilterValues> name="status" label="账号状态">
                      <Select
                        allowClear
                        placeholder="全部状态"
                        options={[
                          { value: 'active', label: '启用' },
                          { value: 'disabled', label: '停用' },
                        ]}
                      />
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
                            void loadAccounts(INITIAL_ACCOUNT_QUERY);
                          }}
                        >
                          重置
                        </Button>
                      </Space>
                    </Form.Item>
                  </div>
      </EnterpriseSearchCard>

      <Card className="enterprise-list-card" title="账号列表">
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
          <Button type="primary" icon={<UserAddOutlined />} onClick={() => {
            setCreateError(undefined);
            setCreateOpen(true);
          }} disabled={!settingsActionPermission.enabled}>
            新增账号
          </Button>
          <Button icon={<ReloadOutlined />} onClick={() => void loadAccounts(submittedQueryRef.current)}>
            刷新列表
          </Button>
        </Space>
        <Table
          rowKey="key"
          columns={accountColumns}
          dataSource={accounts}
          loading={loading}
          pagination={{
            current: pageInfo.page,
            pageSize: pageInfo.pageSize,
            total: pageInfo.totalItems,
            showSizeChanger: false,
            onChange: (page) => void loadAccounts({ ...submittedQueryRef.current, page }),
          }}
          scroll={{ x: 980 }}
        />
      </Card>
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
