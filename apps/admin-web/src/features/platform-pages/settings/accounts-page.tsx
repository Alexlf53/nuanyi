'use client';

import { ReloadOutlined, TeamOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Space, Table, Tag, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useCallback, useEffect, useState } from 'react';
import { fetchAdminAccountList, getSafeAdminAccountErrorMessage, type AdminAccountListItem } from './admin-account-client';
import { AdminPageShell } from '../shared/admin-page-shell';

const { Text } = Typography;

const accountColumns: ColumnsType<AdminAccountListItem> = [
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
    title: '账号 ID',
    dataIndex: 'key',
    render: (value: string) => <Text type="secondary">{value}</Text>,
  },
];

export function AccountsPage() {
  const [rows, setRows] = useState<AdminAccountListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
      setErrorMessage(getSafeAdminAccountErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAccounts();
  }, [loadAccounts]);

  return (
    <AdminPageShell>
      <Space align="center" style={{ justifyContent: 'space-between', width: '100%' }}>
        <Space direction="vertical" size={0}>
          <Text strong>平台账号</Text>
          <Text type="secondary">当前页面只消费真实 API 账号列表，不回退静态账号数据。</Text>
        </Space>
        <Button icon={<ReloadOutlined />} loading={loading} onClick={() => void loadAccounts()}>
          重新拉取
        </Button>
      </Space>
      <Card title="账号列表" extra={<Space><TeamOutlined /><Text type="secondary">共 {total} 个账号</Text></Space>}>
        {errorMessage ? <Alert type="error" showIcon message={errorMessage} style={{ marginBottom: 16 }} /> : null}
        <Table
          columns={accountColumns}
          dataSource={rows}
          loading={loading}
          pagination={false}
          locale={{ emptyText: errorMessage ? '账号列表加载失败或当前无权限访问。' : '暂无平台账号。' }}
          size="middle"
        />
      </Card>
    </AdminPageShell>
  );
}
