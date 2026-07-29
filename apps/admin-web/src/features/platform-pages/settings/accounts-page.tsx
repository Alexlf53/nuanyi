'use client';

import { LinkOutlined, PlusOutlined, StopOutlined } from '@ant-design/icons';
import { Button, Card, Checkbox, Form, Input, Modal, Popconfirm, Space, Table, Tag, Typography, message } from 'antd';
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminPageShell } from '../shared/admin-page-shell';
import { AdminErrorToast } from '../../admin-error-toast';
import { isAdminNetworkBusyMessage } from '../shared/admin-api-client';
import {
  createAdminAccount,
  fetchAdminAccountRoleOptions,
  fetchAdminAccountRoles,
  fetchAdminAccounts,
  getAdminAccountErrorMessage,
  replaceAdminAccountRoles,
  updateAdminAccountStatus,
  type AccountCreatePayload,
  type AccountListItem,
  type AccountPagination,
  type AccountRoleOption,
} from './admin-account-client';

const { Text } = Typography;
const initialPagination: AccountPagination = { page: 1, pageSize: 20, totalItems: 0, totalPages: 0 };

export function AccountsPage() {
  const [createForm] = Form.useForm<AccountCreatePayload>();
  const [messageApi, contextHolder] = message.useMessage();
  const [rows, setRows] = useState<AccountListItem[]>([]);
  const [pagination, setPagination] = useState<AccountPagination>(initialPagination);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [pendingAccountKey, setPendingAccountKey] = useState('');
  const [roleOpen, setRoleOpen] = useState(false);
  const [roleOptions, setRoleOptions] = useState<AccountRoleOption[]>([]);
  const [editingAccount, setEditingAccount] = useState<AccountListItem | null>(null);
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([]);
  const [savingRoles, setSavingRoles] = useState(false);

  const loadAccounts = useCallback(async (next: Pick<AccountPagination, 'page' | 'pageSize'>) => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const result = await fetchAdminAccounts(next);
      setRows(result.items);
      setPagination(result.pagination);
    } catch (error) {
      const safeMessage = getAdminAccountErrorMessage(error);
      setRows([]);
      setPagination((current) => ({ ...current, page: next.page, pageSize: next.pageSize, totalItems: 0, totalPages: 0 }));
      setErrorMessage(safeMessage);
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

  const handleToggleStatus = async (account: AccountListItem) => {
    setPendingAccountKey(account.key);
    try {
      await updateAdminAccountStatus(account.key, account.status === 'active' ? 'disabled' : 'active');
      messageApi.success(account.status === 'active' ? '账号已停用' : '账号已启用');
      await loadAccounts({ page: pagination.page, pageSize: pagination.pageSize });
    } catch (error) {
      const safeMessage = getAdminAccountErrorMessage(error, 'write');
      setErrorMessage(safeMessage);
      if (!isAdminNetworkBusyMessage(safeMessage)) messageApi.error(safeMessage);
    } finally {
      setPendingAccountKey('');
    }
  };

  const handleManageRoles = async (account: AccountListItem) => {
    setPendingAccountKey(`${account.key}:roles`);
    try {
      const [roles, options] = await Promise.all([fetchAdminAccountRoles(account.key), fetchAdminAccountRoleOptions()]);
      setEditingAccount(account);
      setSelectedRoleIds(roles.map((role) => role.roleId));
      setRoleOptions(options);
      setRoleOpen(true);
    } catch (error) {
      const safeMessage = getAdminAccountErrorMessage(error, 'roles');
      setErrorMessage(safeMessage);
      if (!isAdminNetworkBusyMessage(safeMessage)) messageApi.error(safeMessage);
    } finally {
      setPendingAccountKey('');
    }
  };

  const handleSaveRoles = async () => {
    if (!editingAccount) return;
    setSavingRoles(true);
    try {
      await replaceAdminAccountRoles(editingAccount.key, selectedRoleIds);
      setRoleOpen(false);
      setEditingAccount(null);
      messageApi.success('账号角色已保存');
      await loadAccounts({ page: pagination.page, pageSize: pagination.pageSize });
    } catch (error) {
      const safeMessage = getAdminAccountErrorMessage(error, 'roles');
      setErrorMessage(safeMessage);
      if (!isAdminNetworkBusyMessage(safeMessage)) messageApi.error(safeMessage);
    } finally {
      setSavingRoles(false);
    }
  };

  const activeRoleOptions = useMemo(() => roleOptions.filter((role) => role.roleStatus === 'active'), [roleOptions]);
  const columns: ColumnsType<AccountListItem> = [
    { title: '姓名 / 手机号', dataIndex: 'name', render: (name, record) => <Space orientation="vertical" size={0}><Text strong>{name}</Text><Text type="secondary">{record.phone}</Text></Space> },
    { title: '角色', dataIndex: 'roles', render: (roles: AccountListItem['roles']) => roles.length ? <Space wrap>{roles.map((role) => <Tag key={role.roleId}>{role.roleName}</Tag>)}</Space> : <Text type="secondary">未绑定角色</Text> },
    { title: '状态', dataIndex: 'status', render: (status: AccountListItem['status']) => <Tag color={status === 'active' ? 'green' : 'default'}>{status === 'active' ? '启用中' : '已停用'}</Tag> },
    { title: '操作', key: 'action', fixed: 'right', width: 180, render: (_, account) => <Space size={4} wrap><Button type="link" icon={<LinkOutlined />} loading={pendingAccountKey === `${account.key}:roles`} onClick={() => void handleManageRoles(account)}>角色绑定</Button><Popconfirm title={account.status === 'active' ? '确认停用账号？' : '确认启用账号？'} onConfirm={() => handleToggleStatus(account)}><Button type="link" icon={<StopOutlined />} loading={pendingAccountKey === account.key}>{account.status === 'active' ? '停用' : '启用'}</Button></Popconfirm></Space> },
  ];

  return <AdminPageShell>
    {contextHolder}
    <Card title="账号列表" extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateOpen(true)}>新增账号</Button>} className="admin-fill-card">
      <AdminErrorToast content={errorMessage} />
      <Table columns={columns} dataSource={rows} loading={loading} rowKey="key" locale={{ emptyText: isAdminNetworkBusyMessage(errorMessage) ? '暂无平台账号。' : errorMessage ? '账号列表加载失败。' : '暂无平台账号。' }} pagination={{ current: pagination.page, pageSize: pagination.pageSize, total: pagination.totalItems, showSizeChanger: true, showTotal: (total) => `共 ${total} 个账号` }} scroll={{ x: 920 }} onChange={handleTableChange} />
    </Card>
    <Modal title="新增账号" open={createOpen} onOk={() => void handleCreate()} onCancel={() => { setCreateOpen(false); createForm.resetFields(); }} confirmLoading={creating} okText="创建" cancelText="取消"><Form form={createForm} layout="vertical"><Form.Item label="姓名" name="name" rules={[{ required: true, message: '请输入姓名' }]}><Input /></Form.Item><Form.Item label="手机号" name="phone" rules={[{ required: true, message: '请输入手机号' }]}><Input /></Form.Item><Form.Item label="角色编码" name="roleId" rules={[{ required: true, message: '请输入角色编码' }]}><Input /></Form.Item></Form></Modal>
    <Modal title={editingAccount ? `账号角色绑定：${editingAccount.name}` : '账号角色绑定'} open={roleOpen} onOk={() => void handleSaveRoles()} onCancel={() => { setRoleOpen(false); setEditingAccount(null); }} confirmLoading={savingRoles} okText="保存" cancelText="取消"><Checkbox.Group value={selectedRoleIds} onChange={(values) => setSelectedRoleIds(values as string[])}><Space orientation="vertical">{activeRoleOptions.map((role) => <Checkbox key={role.roleId} value={role.roleId}>{role.roleName}（{role.roleId}）</Checkbox>)}</Space></Checkbox.Group></Modal>
  </AdminPageShell>;
}
