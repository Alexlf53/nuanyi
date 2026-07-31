'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ReloadOutlined,
  UserAddOutlined,
} from '@ant-design/icons';
import {
  Button,
  Alert,
  Card,
  Form,
  Input,
  Modal,
  Radio,
  Select,
  Space,
  Table,
  Tag,
  Typography,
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
  getEnterpriseAccountSaveErrorMessage,
  getEnterpriseAccountRoleWriteLimitHint,
  getEnterpriseAccounts,
  getEnterpriseRbacSession,
  getEnterpriseRoles,
  replaceEnterpriseAccountRoles,
  updateEnterpriseAccountName,
  updateEnterpriseAccountStatus,
  type EnterpriseAccountListQuery,
  type EnterpriseAccountRecord,
  type EnterpriseRbacPagination,
  type EnterpriseRoleRecord,
} from './enterprise-rbac-client';
import { resolveEnterpriseSettingsActionPermission } from './enterprise-action-permission-facade';
import { useEnterpriseListRequestSequence } from './list-request-sequence';
import { EnterpriseErrorToast } from '../enterprise-shell/enterprise-error-toast';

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
  status: 'enabled' | 'disabled' | 'pending';
  statusLabel: string;
  lastActiveAt: string;
}

interface CreateAccountValues {
  name: string;
  phone: string;
  roleCode: EnterpriseRoleCode;
}

interface EditAccountValues {
  name: string;
  phone: string;
  roleIds: string[];
  status: EnterpriseRbacAccountStatus;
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
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editSaving, setEditSaving] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState<string>();
  const [editingAccount, setEditingAccount] = useState<AccountRow>();
  const [roleOptions, setRoleOptions] = useState<EnterpriseRoleRecord[]>([]);
  const [editForm] = Form.useForm<EditAccountValues>();
  const roleDialogRequestGuardRef = useRef(new EnterpriseAccountRoleDialogRequestGuard());
  const { beginRequest, invalidate, isLatestRequest } = useEnterpriseListRequestSequence();
  const settingsActionPermission = useMemo(
    () => resolveEnterpriseSettingsActionPermission({ permissions: getEnterpriseRbacSession().permissions }),
    [],
  );
  const canEditAccount = settingsActionPermission.enabled
    && enterpriseAccountUiContract.assignRole.available
    && enterpriseAccountUiContract.updateName.available
    && enterpriseAccountUiContract.updateStatus.available;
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
      render: (_: string, row: AccountRow) => <Tag color={accountStatusColorMap[row.statusLabel]}>{row.statusLabel}</Tag>,
    },
    { title: '最近登录', dataIndex: 'lastActiveAt', key: 'lastActiveAt', width: 168 },
    {
      title: '操作',
      key: 'actions',
      fixed: 'right',
      width: 144,
      render: (_: unknown, row: AccountRow) => (
        <Button
          type="link"
          disabled={!canEditAccount}
          onClick={() => void openEditModal(row)}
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

  async function openEditModal(account: AccountRow) {
    const request = roleDialogRequestGuardRef.current.open(account.key);
    setEditingAccount(account);
    setEditModalOpen(true);
    setEditLoading(true);
    setEditError(undefined);
    editForm.setFieldsValue({
      name: account.name,
      phone: account.phone,
      roleIds: account.roles.map((role) => role.roleId),
      status: account.status === 'disabled' ? 'disabled' : 'active',
    });
    try {
      const session = getEnterpriseRbacSession();
      const roles = await getEnterpriseRoles({ page: 1, pageSize: 100 }, session);
      if (!roleDialogRequestGuardRef.current.isCurrent(request)) {
        return;
      }
      setRoleOptions(roles.items);
    } catch (caught) {
      if (!roleDialogRequestGuardRef.current.isCurrent(request)) {
        return;
      }
      setRoleOptions([]);
      setEditError(getEnterpriseAccountSaveErrorMessage(caught));
    } finally {
      if (roleDialogRequestGuardRef.current.isCurrent(request)) {
        setEditLoading(false);
      }
    }
  }

  async function handleSaveAccount(values: EditAccountValues) {
    const request = roleDialogRequestGuardRef.current.current();
    if (!request) {
      return;
    }

    setEditSaving(true);
    setEditError(undefined);
    try {
      const session = getEnterpriseRbacSession();
      await updateEnterpriseAccountName({ accountId: request.accountId, name: values.name }, session);
      await replaceEnterpriseAccountRoles({ accountId: request.accountId, roleIds: values.roleIds }, session);
      await updateEnterpriseAccountStatus({ accountId: request.accountId, status: values.status }, session);
      if (!roleDialogRequestGuardRef.current.isCurrent(request)) {
        return;
      }
      const nextAccounts = await loadAccounts(submittedQueryRef.current);
      if (!roleDialogRequestGuardRef.current.isCurrent(request)) {
        return;
      }
      const nextEditingAccount = nextAccounts.find((account) => account.key === request.accountId);
      if (nextEditingAccount) {
        setEditingAccount(nextEditingAccount);
        editForm.setFieldsValue({
          name: nextEditingAccount.name,
          phone: nextEditingAccount.phone,
          roleIds: nextEditingAccount.roles.map((role) => role.roleId),
          status: nextEditingAccount.status === 'disabled' ? 'disabled' : 'active',
        });
      }
    } catch (caught) {
      if (roleDialogRequestGuardRef.current.isCurrent(request)) {
        setEditError(getEnterpriseAccountSaveErrorMessage(caught));
      }
    } finally {
      if (roleDialogRequestGuardRef.current.isCurrent(request)) {
        setEditSaving(false);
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
                        <Button type="primary" htmlType="submit">
                          查询
                        </Button>
                        <Button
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
        <EnterpriseErrorToast content={createError} />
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
        title={editingAccount ? `编辑账号：${editingAccount.name}` : '编辑账号'}
        open={editModalOpen}
        confirmLoading={editSaving}
        okText="保存"
        cancelText="取消"
        onCancel={() => {
          if (!editSaving) {
            roleDialogRequestGuardRef.current.close();
            setEditModalOpen(false);
            setEditingAccount(undefined);
            setEditError(undefined);
            editForm.resetFields();
          }
        }}
        onOk={() => void editForm.submit()}
        okButtonProps={{ disabled: !canEditAccount }}
        destroyOnClose
      >
        <EnterpriseErrorToast content={editError} />
        <Form form={editForm} layout="vertical" onFinish={(values) => void handleSaveAccount(values)}>
          <Form.Item name="name" label="姓名" rules={[{ required: true, message: '请输入姓名' }]}>
            <Input placeholder="请输入员工姓名" />
          </Form.Item>
          <Form.Item name="phone" label="手机号">
            <Input disabled />
          </Form.Item>
          <Form.Item
            name="roleIds"
            label="绑定角色"
            extra={`${getEnterpriseAccountRoleWriteLimitHint()} 清空后保存表示解绑当前角色。`}
          >
            <Select
              mode="multiple"
              loading={editLoading}
              allowClear
              placeholder="请选择角色"
              options={roleOptions.map((role) => ({
                value: role.roleId,
                label: role.status === 'disabled' ? `${role.roleName}（停用）` : role.roleName,
              }))}
            />
          </Form.Item>
          <Form.Item name="status" label="账号状态" rules={[{ required: true, message: '请选择账号状态' }]}>
            <Radio.Group>
              <Radio value="active">启用</Radio>
              <Radio value="disabled">停用</Radio>
            </Radio.Group>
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
    status: account.status,
    statusLabel: account.status === 'disabled' ? '停用' : account.status === 'pending' ? '待激活' : '启用',
    lastActiveAt: account.lastActiveAt ?? '尚未登录',
  };
}
