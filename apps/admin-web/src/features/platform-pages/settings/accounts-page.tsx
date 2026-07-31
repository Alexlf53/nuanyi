'use client';

import { PlusOutlined } from '@ant-design/icons';
import { Button, Card, Checkbox, Form, Input, Modal, Popconfirm, Radio, Select, Space, Table, Tag, Typography, message } from 'antd';
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table';
import { useCallback, useEffect, useState } from 'react';
import { AdminPageShell } from '../shared/admin-page-shell';
import { AdminErrorToast } from '../../admin-error-toast';
import { isAdminNetworkBusyMessage } from '../shared/admin-api-client';
import {
  createAdminAccount,
  deleteAdminAccount,
  fetchAdminAccountRoleOptions,
  fetchAdminAccounts,
  getAdminAccountErrorMessage,
  saveAdminAccount,
  type AccountCreatePayload,
  type AccountListItem,
  type AccountPagination,
  type AccountRoleOption,
} from './admin-account-client';

const { Text } = Typography;
const initialPagination: AccountPagination = { page: 1, pageSize: 20, totalItems: 0, totalPages: 0 };
type AccountEditFormValues = { name: string; phone: string; roleIds: string[]; status: AccountListItem['status'] };

export function AccountsPage() {
  const [createForm] = Form.useForm<AccountCreatePayload>();
  const [editForm] = Form.useForm<AccountEditFormValues>();
  const [messageApi, contextHolder] = message.useMessage();
  const [rows, setRows] = useState<AccountListItem[]>([]);
  const [pagination, setPagination] = useState<AccountPagination>(initialPagination);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createRoleOptions, setCreateRoleOptions] = useState<AccountRoleOption[]>([]);
  const [createRoleOptionsLoading, setCreateRoleOptionsLoading] = useState(false);
  const [createRoleOptionsError, setCreateRoleOptionsError] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [roleOptions, setRoleOptions] = useState<AccountRoleOption[]>([]);
  const [editingAccount, setEditingAccount] = useState<AccountListItem | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingAccountKey, setDeletingAccountKey] = useState('');

  const loadAccounts = useCallback(async (next: Pick<AccountPagination, 'page' | 'pageSize'>) => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const result = await fetchAdminAccounts(next);
      setRows(result.items);
      setPagination(result.pagination);
      return true;
    } catch (error) {
      const safeMessage = getAdminAccountErrorMessage(error);
      setRows([]);
      setPagination((current) => ({ ...current, page: next.page, pageSize: next.pageSize, totalItems: 0, totalPages: 0 }));
      setErrorMessage(safeMessage);
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadAccounts(initialPagination), 0);
    return () => window.clearTimeout(timer);
  }, [loadAccounts]);

  const handleTableChange = (next: TablePaginationConfig) => {
    void loadAccounts({ page: next.current ?? 1, pageSize: next.pageSize ?? pagination.pageSize });
  };

  const handleCreate = async () => {
    const values = await createForm.validateFields();
    setCreating(true);
    try {
      await createAdminAccount({ name: values.name.trim(), phone: values.phone.trim(), roleId: values.roleId.trim() });
      setCreateOpen(false);
      createForm.resetFields();
      messageApi.success('账号已创建');
      await loadAccounts({ page: 1, pageSize: pagination.pageSize });
    } catch (error) {
      const safeMessage = getAdminAccountErrorMessage(error, 'write');
      setErrorMessage(safeMessage);
      if (!isAdminNetworkBusyMessage(safeMessage)) messageApi.error(safeMessage);
    } finally {
      setCreating(false);
    }
  };

  const handleOpenCreate = async () => {
    setCreateOpen(true);
    setCreateRoleOptionsLoading(true);
    setCreateRoleOptionsError(null);
    try {
      setCreateRoleOptions(await fetchAdminAccountRoleOptions());
    } catch (error) {
      setCreateRoleOptionsError(getAdminAccountErrorMessage(error, 'roles'));
    } finally {
      setCreateRoleOptionsLoading(false);
    }
  };

  const handleOpenEdit = async (account: AccountListItem) => {
    try {
      const options = await fetchAdminAccountRoleOptions();
      setEditingAccount(account);
      setRoleOptions(options);
      editForm.setFieldsValue({
        name: account.name,
        phone: account.phone,
        roleIds: account.roles.map((role) => role.roleId),
        status: account.status,
      });
      setEditOpen(true);
    } catch (error) {
      const safeMessage = getAdminAccountErrorMessage(error, 'write');
      setErrorMessage(safeMessage);
      if (!isAdminNetworkBusyMessage(safeMessage)) messageApi.error(safeMessage);
    }
  };

  const handleSaveEdit = async () => {
    if (!editingAccount) return;
    const values = await editForm.validateFields();
    setSavingEdit(true);
    try {
      await saveAdminAccount({
        accountId: editingAccount.key,
        name: values.name.trim(),
        roleIds: values.roleIds,
        status: values.status,
      });
      const didReadBack = await loadAccounts({ page: pagination.page, pageSize: pagination.pageSize });
      if (!didReadBack) return;
      setEditOpen(false);
      setEditingAccount(null);
      editForm.resetFields();
      messageApi.success('账号已保存');
    } catch (error) {
      const safeMessage = getAdminAccountErrorMessage(error, 'write');
      setErrorMessage(safeMessage);
      if (!isAdminNetworkBusyMessage(safeMessage)) messageApi.error(safeMessage);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteAccount = async (account: AccountListItem) => {
    setDeletingAccountKey(account.key);
    try {
      await deleteAdminAccount(account.key);
      const didReadBack = await loadAccounts({ page: pagination.page, pageSize: pagination.pageSize });
      if (!didReadBack) return;
      messageApi.success('账号已删除');
    } catch (error) {
      const safeMessage = getAdminAccountErrorMessage(error, 'write');
      setErrorMessage(safeMessage);
      if (!isAdminNetworkBusyMessage(safeMessage)) messageApi.error(safeMessage);
    } finally {
      setDeletingAccountKey('');
    }
  };

  const columns: ColumnsType<AccountListItem> = [
    { title: '姓名 / 手机号', dataIndex: 'name', render: (name, record) => <Space orientation="vertical" size={0}><Text strong>{name}</Text><Text type="secondary">{record.phone}</Text></Space> },
    { title: '角色', dataIndex: 'roles', render: (roles: AccountListItem['roles']) => roles.length ? <Space wrap>{roles.map((role) => <Tag key={role.roleId}>{role.roleName}</Tag>)}</Space> : <Text type="secondary">未绑定角色</Text> },
    { title: '状态', dataIndex: 'statusLabel', render: (statusLabel: string, account) => <Tag color={account.status === 'active' ? 'green' : 'default'}>{statusLabel}</Tag> },
    {
      title: '操作',
      key: 'action',
      fixed: 'right',
      width: 116,
      render: (_, account) => (
        <Space size={4}>
          <Button type="link" onClick={() => void handleOpenEdit(account)}>编辑</Button>
          <Popconfirm
            title="确认删除账号？"
            description="删除后不可恢复。"
            onConfirm={() => void handleDeleteAccount(account)}
            okText="删除"
            cancelText="取消"
          >
            <Button type="link" danger loading={deletingAccountKey === account.key}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return <AdminPageShell>
    {contextHolder}
    <Card title="账号列表" extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => void handleOpenCreate()}>新增账号</Button>} className="admin-fill-card">
      <AdminErrorToast content={errorMessage} />
      <Table columns={columns} dataSource={rows} loading={loading} rowKey="key" locale={{ emptyText: isAdminNetworkBusyMessage(errorMessage) ? '暂无平台账号。' : errorMessage ? '账号列表加载失败。' : '暂无平台账号。' }} pagination={{ current: pagination.page, pageSize: pagination.pageSize, total: pagination.totalItems, showSizeChanger: true, showTotal: (total) => `共 ${total} 个账号` }} scroll={{ x: 920 }} onChange={handleTableChange} />
    </Card>
    <Modal
      title="新增账号"
      open={createOpen}
      onOk={() => void handleCreate()}
      onCancel={() => {
        setCreateOpen(false);
        createForm.resetFields();
        setCreateRoleOptionsError(null);
      }}
      confirmLoading={creating}
      okButtonProps={{ disabled: createRoleOptionsLoading || Boolean(createRoleOptionsError) }}
      okText="创建"
      cancelText="取消"
    >
      {createRoleOptionsError && <AdminErrorToast content={createRoleOptionsError} />}
      <Form form={createForm} layout="vertical">
        <Form.Item label="姓名" name="name" rules={[{ required: true, message: '请输入姓名' }]}><Input /></Form.Item>
        <Form.Item label="手机号" name="phone" rules={[{ required: true, message: '请输入手机号' }]}><Input /></Form.Item>
        <Form.Item label="角色" name="roleId" rules={[{ required: true, message: '请选择角色' }]}>
          <Select
            loading={createRoleOptionsLoading}
            disabled={createRoleOptionsLoading || Boolean(createRoleOptionsError)}
            options={createRoleOptions.map((role) => ({ label: role.roleName, value: role.roleId, disabled: role.roleStatus === 'disabled' }))}
            placeholder="请选择角色"
          />
        </Form.Item>
      </Form>
    </Modal>
    <Modal title={editingAccount ? `编辑账号：${editingAccount.name}` : '编辑账号'} open={editOpen} onOk={() => void handleSaveEdit()} onCancel={() => { setEditOpen(false); setEditingAccount(null); editForm.resetFields(); }} confirmLoading={savingEdit} okText="保存" cancelText="取消"><Form form={editForm} layout="vertical"><Form.Item label="姓名" name="name" rules={[{ required: true, message: '请输入姓名' }]}><Input /></Form.Item><Form.Item label="手机号" name="phone"><Input disabled /></Form.Item><Form.Item label="角色" name="roleIds"><Checkbox.Group><Space orientation="vertical">{roleOptions.map((role) => <Checkbox key={role.roleId} value={role.roleId} disabled={role.roleStatus === 'disabled'}>{role.roleName}</Checkbox>)}</Space></Checkbox.Group></Form.Item><Form.Item label="账号状态" name="status" rules={[{ required: true, message: '请选择账号状态' }]}><Radio.Group><Radio value="active">启用</Radio><Radio value="disabled">停用</Radio></Radio.Group></Form.Item></Form></Modal>
  </AdminPageShell>;
}
