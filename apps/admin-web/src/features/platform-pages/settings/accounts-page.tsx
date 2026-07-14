'use client';

import { LinkOutlined, PlusOutlined, ReloadOutlined, StopOutlined, TeamOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Checkbox, Form, Input, Modal, Popconfirm, Space, Table, Tag, Typography, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  createAdminAccount,
  fetchAdminAccountList,
  fetchAdminAccountRoles,
  fetchAdminRoleOptions,
  getSafeAdminAccountErrorMessage,
  replaceAdminAccountRoles,
  updateAdminAccountStatus,
  type AdminAccountCreatePayload,
  type AdminAccountListItem,
  type AdminAccountRoleOption,
} from './admin-account-client';
import { AdminPageShell } from '../shared/admin-page-shell';

const { Text } = Typography;

const accountColumns = (
  onToggleStatus: (record: AdminAccountListItem) => Promise<void>,
  onManageRoles: (record: AdminAccountListItem) => Promise<void>,
  pendingAccountId: string,
): ColumnsType<AdminAccountListItem> => [
  {
    title: '姓名 / 手机号',
    dataIndex: 'name',
    render: (name, record) => (
      <Space direction="vertical" size={0}>
        <Text strong>{name}</Text>
        <Text type="secondary">{record.phone}</Text>
      </Space>
    ),
  },
  {
    title: '角色',
    dataIndex: 'roles',
    render: (roles: AdminAccountListItem['roles']) =>
      roles.length === 0
        ? <Text type="secondary">未绑定角色</Text>
        : (
          <Space wrap>
            {roles.map((role) => (
              <Tag key={role.roleId} color={role.roleStatus === 'disabled' ? 'default' : 'blue'}>
                {role.roleName}
              </Tag>
            ))}
          </Space>
        ),
  },
  {
    title: '状态',
    dataIndex: 'status',
    render: (status: AdminAccountListItem['status']) => (
      <Tag color={status === 'active' ? 'green' : 'default'}>{status === 'active' ? '启用中' : '已停用'}</Tag>
    ),
  },
  {
    title: '操作',
    key: 'actions',
    render: (_, record) => (
      <Space size={4} wrap>
        <Button
          type="link"
          icon={<LinkOutlined />}
          loading={pendingAccountId === `${record.key}:roles`}
          onClick={() => void onManageRoles(record)}
        >
          角色绑定
        </Button>
        <Popconfirm
          title={record.status === 'active' ? '确认停用账号？' : '确认启用账号？'}
          onConfirm={() => onToggleStatus(record)}
          okText="确认"
          cancelText="取消"
        >
          <Button
            type="link"
            icon={<StopOutlined />}
            loading={pendingAccountId === record.key}
          >
            {record.status === 'active' ? '停用' : '启用'}
          </Button>
        </Popconfirm>
      </Space>
    ),
  },
];

export function AccountsPage() {
  const [createForm] = Form.useForm<AdminAccountCreatePayload>();
  const [messageApi, contextHolder] = message.useMessage();
  const [rows, setRows] = useState<AdminAccountListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [pendingAccountId, setPendingAccountId] = useState('');
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [roleOptions, setRoleOptions] = useState<AdminAccountRoleOption[]>([]);
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([]);
  const [editingAccount, setEditingAccount] = useState<AdminAccountListItem | null>(null);
  const [savingRoles, setSavingRoles] = useState(false);

  const loadAccounts = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);

    try {
      const data = await fetchAdminAccountList();
      setRows(data.items);
      setTotal(data.total);
    } catch (error) {
      setRows([]);
      setTotal(0);
      const safeMessage = getSafeAdminAccountErrorMessage(error, 'list');
      setErrorMessage(safeMessage);
      messageApi.error(safeMessage);
    } finally {
      setLoading(false);
    }
  }, [messageApi]);

  useEffect(() => {
    void loadAccounts();
  }, [loadAccounts]);

  const activeRoleOptions = useMemo(
    () => roleOptions.filter((role) => role.roleStatus === 'active'),
    [roleOptions],
  );

  const handleCreate = async () => {
    const values = await createForm.validateFields();
    setCreating(true);
    try {
      await createAdminAccount({
        name: values.name.trim(),
        phone: values.phone.trim(),
        roleId: values.roleId.trim(),
      });
      setCreateModalOpen(false);
      createForm.resetFields();
      messageApi.success('账号已创建');
      await loadAccounts();
    } catch (error) {
      const safeMessage = getSafeAdminAccountErrorMessage(error, 'create');
      setErrorMessage(safeMessage);
      messageApi.error(safeMessage);
    } finally {
      setCreating(false);
    }
  };

  const handleToggleStatus = async (record: AdminAccountListItem) => {
    setPendingAccountId(record.key);
    try {
      await updateAdminAccountStatus(record.key, record.status === 'active' ? 'disabled' : 'active');
      messageApi.success(record.status === 'active' ? '账号已停用' : '账号已启用');
      await loadAccounts();
    } catch (error) {
      const safeMessage = getSafeAdminAccountErrorMessage(error, 'status');
      setErrorMessage(safeMessage);
      messageApi.error(safeMessage);
    } finally {
      setPendingAccountId('');
    }
  };

  const handleManageRoles = async (record: AdminAccountListItem) => {
    setPendingAccountId(`${record.key}:roles`);
    try {
      const [roles, options] = await Promise.all([
        fetchAdminAccountRoles(record.key),
        fetchAdminRoleOptions(),
      ]);
      setEditingAccount(record);
      setSelectedRoleIds(roles.map((role) => role.roleId));
      setRoleOptions(options);
      setRoleModalOpen(true);
    } catch (error) {
      const safeMessage = getSafeAdminAccountErrorMessage(error, 'roles_read');
      setErrorMessage(safeMessage);
      messageApi.error(safeMessage);
    } finally {
      setPendingAccountId('');
    }
  };

  const handleSaveRoles = async () => {
    if (!editingAccount) {
      return;
    }

    setSavingRoles(true);
    try {
      await replaceAdminAccountRoles(editingAccount.key, selectedRoleIds);
      setRoleModalOpen(false);
      setEditingAccount(null);
      setSelectedRoleIds([]);
      messageApi.success('账号角色已保存');
      await loadAccounts();
    } catch (error) {
      const safeMessage = getSafeAdminAccountErrorMessage(error, 'roles_save');
      setErrorMessage(safeMessage);
      messageApi.error(safeMessage);
    } finally {
      setSavingRoles(false);
    }
  };

  return (
    <AdminPageShell>
      {contextHolder}
      <Space align="center" style={{ justifyContent: 'space-between', width: '100%' }}>
        <Space direction="vertical" size={0}>
          <Text strong>平台账号</Text>
          <Text type="secondary">当前页面只消费真实 API，不回退静态账号数据。</Text>
        </Space>
        <Space>
          <Button icon={<PlusOutlined />} type="primary" onClick={() => setCreateModalOpen(true)}>
            新增账号
          </Button>
          <Button icon={<ReloadOutlined />} loading={loading} onClick={() => void loadAccounts()}>
            重新拉取
          </Button>
        </Space>
      </Space>
      <Card title="账号列表" extra={<Space><TeamOutlined /><Text type="secondary">共 {total} 个账号</Text></Space>}>
        {errorMessage ? <Alert type="error" showIcon message={errorMessage} style={{ marginBottom: 16 }} /> : null}
        <Table
          columns={accountColumns(handleToggleStatus, handleManageRoles, pendingAccountId)}
          dataSource={rows}
          loading={loading}
          pagination={false}
          rowKey="key"
          locale={{ emptyText: errorMessage ? '账号列表加载失败或当前无权限访问。' : '暂无平台账号。' }}
          size="middle"
        />
      </Card>
      <Modal
        title="新增账号"
        open={createModalOpen}
        onOk={() => void handleCreate()}
        onCancel={() => {
          setCreateModalOpen(false);
          createForm.resetFields();
        }}
        confirmLoading={creating}
        okText="创建"
        cancelText="取消"
      >
        <Form form={createForm} layout="vertical">
          <Form.Item label="姓名" name="name" rules={[{ required: true, message: '请输入姓名' }]}>
            <Input placeholder="请输入账号姓名" />
          </Form.Item>
          <Form.Item label="手机号" name="phone" rules={[{ required: true, message: '请输入手机号' }]}>
            <Input placeholder="请输入 11 位手机号" />
          </Form.Item>
          <Form.Item label="角色编码" name="roleId" rules={[{ required: true, message: '请输入角色编码' }]}>
            <Input placeholder="请输入现有角色编码" />
          </Form.Item>
        </Form>
      </Modal>
      <Modal
        title={editingAccount ? `账号角色绑定：${editingAccount.name}` : '账号角色绑定'}
        open={roleModalOpen}
        onOk={() => void handleSaveRoles()}
        onCancel={() => {
          setRoleModalOpen(false);
          setEditingAccount(null);
          setSelectedRoleIds([]);
        }}
        confirmLoading={savingRoles}
        okText="保存"
        cancelText="取消"
      >
        <Space direction="vertical" size={12} style={{ width: '100%' }}>
          <Text type="secondary">支持多角色绑定；清空全部勾选后保存将执行解绑。</Text>
          <Checkbox.Group
            style={{ width: '100%' }}
            value={selectedRoleIds}
            onChange={(values) => setSelectedRoleIds(values as string[])}
          >
            <Space direction="vertical" size={8} style={{ width: '100%' }}>
              {activeRoleOptions.map((role) => (
                <Checkbox key={role.roleId} value={role.roleId}>
                  <Space>
                    <Text>{role.roleName}</Text>
                    <Text type="secondary">{role.roleId}</Text>
                  </Space>
                </Checkbox>
              ))}
            </Space>
          </Checkbox.Group>
          {roleOptions.some((role) => role.roleStatus === 'disabled') ? (
            <Text type="secondary">停用角色不会出现在可选绑定列表中。</Text>
          ) : null}
        </Space>
      </Modal>
    </AdminPageShell>
  );
}
