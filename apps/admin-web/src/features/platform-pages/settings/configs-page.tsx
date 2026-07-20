'use client';

import { ReloadOutlined } from '@ant-design/icons';
import { SystemConfigModule, SystemConfigValueType, type SystemConfigReadDto } from '@nuanyi/shared-kernel';
import { Alert, Button, Card, Empty, Form, Input, InputNumber, Modal, Select, Space, Table, Tag, Typography, message } from 'antd';
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table';
import { useCallback, useEffect, useState } from 'react';
import { AdminInlineLoadingState } from '../shared/admin-loading-state';
import { AdminPageShell } from '../shared/admin-page-shell';
import { AdminTableActionButton, AdminTableActionRow } from '../shared/admin-table-action-row';
import { SearchCard } from '../shared/filter-card';
import { fetchSystemConfigs, getSystemConfigErrorMessage, updateSystemConfig, type SystemConfigList, type SystemConfigQuery } from './system-config-api';

const { Text } = Typography;
const defaultList: SystemConfigList = { items: [], pagination: { page: 1, pageSize: 20, totalItems: 0, totalPages: 0 } };
const moduleLabels: Record<SystemConfigModule, string> = { [SystemConfigModule.CustomerService]: '客服', [SystemConfigModule.Application]: '投递' };

type EditValues = { value: string | number; reason?: string };

export function ConfigsPage() {
  const [form] = Form.useForm<SystemConfigQuery>();
  const [editForm] = Form.useForm<EditValues>();
  const [messageApi, contextHolder] = message.useMessage();
  const [data, setData] = useState<SystemConfigList>(defaultList);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [editing, setEditing] = useState<SystemConfigReadDto | null>(null);
  const [saving, setSaving] = useState(false);

  const loadConfigs = useCallback(async (query: SystemConfigQuery = {}) => {
    setLoading(true);
    setErrorMessage(null);
    try {
      setData(await fetchSystemConfigs(query));
    } catch (error) {
      setData({ items: [], pagination: { ...defaultList.pagination, page: query.page ?? 1, pageSize: query.pageSize ?? 20 } });
      setErrorMessage(getSystemConfigErrorMessage(error, '系统配置加载失败，请稍后重试'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadConfigs(defaultList.pagination); }, [loadConfigs]);

  const columns: ColumnsType<SystemConfigReadDto> = [
    { title: '配置项', dataIndex: 'key', render: (key, record) => <Space direction="vertical" size={0}><Text strong>{key}</Text><Text type="secondary">{record.scope}</Text></Space> },
    { title: '模块', dataIndex: 'module', render: (value: SystemConfigModule) => moduleLabels[value] },
    { title: '当前值', dataIndex: 'displayValue' },
    { title: '值类型', dataIndex: 'valueType', render: (value) => <Tag>{value}</Tag> },
    { title: '更新时间', dataIndex: 'updatedAt', render: (value) => value || '-' },
    { title: '操作', key: 'actions', render: (_, record) => <AdminTableActionRow><AdminTableActionButton onClick={() => openEdit(record)}>编辑</AdminTableActionButton></AdminTableActionRow> },
  ];

  function openEdit(record: SystemConfigReadDto) {
    setEditing(record);
    editForm.setFieldsValue({ value: record.valueType === SystemConfigValueType.Integer ? Number(record.displayValue) : record.displayValue, reason: undefined });
  }

  async function save() {
    if (!editing) return;
    const values = await editForm.validateFields();
    setSaving(true);
    try {
      await updateSystemConfig(editing.key, { value: values.value as never, expectedUpdatedAt: editing.updatedAt || undefined, reason: values.reason });
      messageApi.success('系统配置已保存');
      setEditing(null);
      await loadConfigs({ ...form.getFieldsValue(), page: data.pagination.page, pageSize: data.pagination.pageSize });
    } catch (error) {
      messageApi.error(getSystemConfigErrorMessage(error, '系统配置保存失败，请稍后重试'));
    } finally { setSaving(false); }
  }

  const currentQuery = () => ({ ...form.getFieldsValue(), page: data.pagination.page, pageSize: data.pagination.pageSize });
  return <AdminPageShell>{contextHolder}
    <Space style={{ justifyContent: 'space-between', width: '100%' }}><Text strong>系统配置</Text><Button icon={<ReloadOutlined />} loading={loading} onClick={() => void loadConfigs(currentQuery())}>重新加载</Button></Space>
    <SearchCard<SystemConfigQuery> cardClassName="admin-filter-card" rowClassName="admin-filter-form" formProps={{ form, layout: 'inline', onFinish: (values) => void loadConfigs({ ...values, page: 1, pageSize: data.pagination.pageSize }) }}>
      <Form.Item label="模块" name="module"><Select allowClear placeholder="全部模块" options={Object.values(SystemConfigModule).map((value) => ({ value, label: moduleLabels[value] }))} /></Form.Item>
      <Form.Item className="admin-filter-actions"><Button type="primary" htmlType="submit">查询</Button></Form.Item>
    </SearchCard>
    {loading && data.items.length === 0 && !errorMessage ? <AdminInlineLoadingState title="正在加载系统配置" description="正在读取服务端配置和分页数据。" /> : null}
    <Card title="配置列表" extra={<Text type="secondary">共 {data.pagination.totalItems} 项</Text>}>
      {errorMessage ? <Alert type="error" showIcon message={errorMessage} action={<Button size="small" onClick={() => void loadConfigs(currentQuery())}>重新加载</Button>} style={{ marginBottom: 16 }} /> : null}
      <Table columns={columns} dataSource={data.items} rowKey="key" loading={loading} locale={{ emptyText: errorMessage ? '系统配置加载失败，请重新加载。' : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无系统配置" /> }} pagination={{ current: data.pagination.page, pageSize: data.pagination.pageSize, total: data.pagination.totalItems, showSizeChanger: true, showTotal: (total) => `共 ${total} 项` }} onChange={(pagination: TablePaginationConfig) => void loadConfigs({ ...form.getFieldsValue(), page: pagination.current ?? 1, pageSize: pagination.pageSize ?? data.pagination.pageSize })} />
    </Card>
    <Modal title={editing ? `编辑配置：${editing.key}` : '编辑配置'} open={Boolean(editing)} onCancel={() => setEditing(null)} onOk={() => void save()} confirmLoading={saving} okText="保存" cancelText="取消">
      <Form form={editForm} layout="vertical"><Form.Item label="配置值" name="value" rules={[{ required: true, message: '请输入配置值' }]}>{editing?.valueType === SystemConfigValueType.Integer ? <InputNumber style={{ width: '100%' }} /> : <Input />}</Form.Item><Form.Item label="变更说明" name="reason"><Input.TextArea rows={3} maxLength={100} /></Form.Item></Form>
    </Modal>
  </AdminPageShell>;
}
