'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  PlusOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import {
  Button,
  Card,
  Col,
  Form,
  Input,
  Modal,
  Popconfirm,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  message,
  Alert,
  type TableProps,
} from 'antd';
import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import {
  createEnterpriseRole,
  deleteEnterpriseRole,
  disableEnterpriseRole,
  getEnterpriseAccountLoadErrorMessage,
  getEnterprisePermissionOptions,
  getEnterpriseRbacSession,
  getEnterpriseRoleActionErrorMessage,
  getEnterpriseRoles,
  getEnterpriseRoleCreateErrorMessage,
  getEnterpriseRoleSaveErrorMessage,
  saveEnterpriseRole,
  type EnterpriseRbacListQuery,
  type EnterpriseRbacPagination,
  type EnterpriseRoleRecord,
} from './enterprise-rbac-client';
import { resolveEnterpriseSettingsActionPermission } from './enterprise-action-permission-facade';
import {
  ENTERPRISE_FILTER_ACTIONS_CLASS_NAME,
  ENTERPRISE_FILTER_ITEM_CLASS_NAME,
  ENTERPRISE_FILTER_ITEM_WIDE_CLASS_NAME,
  joinEnterpriseFilterClassNames,
} from './filters/enterprise-filter-layout';
import { EnterpriseSearchCard } from './filters/enterprise-search-card';
import { useEnterpriseListRequestSequence } from './list-request-sequence';

interface RoleRow {
  key: string;
  name: string;
  roleCode: string;
  permissions: EnterprisePermissionCode[];
  status: string;
  updatedAt: string;
  menuScope: string;
  dataScope: string;
}

interface CreateRoleFormValues {
  roleId: string;
  roleName: string;
}

interface RoleFilterValues {
  keyword?: string;
}

const DEFAULT_ROLE_FILTER_VALUES: RoleFilterValues = {};
const INITIAL_ROLE_QUERY: EnterpriseRbacListQuery = { page: 1, pageSize: 10 };

export function RolesManagementBoard() {
  const [messageApi, messageContextHolder] = message.useMessage();
  const [createForm] = Form.useForm<CreateRoleFormValues>();
  const [filterForm] = Form.useForm<RoleFilterValues>();
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const submittedQueryRef = useRef<EnterpriseRbacListQuery>(INITIAL_ROLE_QUERY);
  const [pageInfo, setPageInfo] = useState<EnterpriseRbacPagination>({
    ...INITIAL_ROLE_QUERY,
    totalItems: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [creating, setCreating] = useState(false);
  const [actingRoleKey, setActingRoleKey] = useState<string>();
  const [error, setError] = useState<string>();
  const [editingRoleId, setEditingRoleId] = useState<string>();
  const [permissionValues, setPermissionValues] = useState<EnterprisePermissionCode[]>([]);
  const settingsActionPermission = resolveEnterpriseSettingsActionPermission({
    permissions: getEnterpriseRbacSession().permissions,
  });
  const permissionOptions = useMemo(() => getEnterprisePermissionOptions(), []);
  const { beginRequest, invalidate, isLatestRequest } = useEnterpriseListRequestSequence();

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) void loadRoles(INITIAL_ROLE_QUERY);
    });
    return () => {
      active = false;
      invalidate();
    };
  }, [invalidate]);

  async function loadRoles(query: EnterpriseRbacListQuery = submittedQueryRef.current) {
    const requestId = beginRequest();
    submittedQueryRef.current = query;
    setLoading(true);
    setError(undefined);
    try {
      const result = await getEnterpriseRoles(query, getEnterpriseRbacSession());
      if (!isLatestRequest(requestId)) return;
      setRoles(result.items.map(toRoleRow));
      setPageInfo(result.pagination);
    } catch (caught) {
      if (!isLatestRequest(requestId)) return;
      setRoles([]);
      setPageInfo((current) => ({ ...current, totalItems: 0, totalPages: 0 }));
      setError(getEnterpriseAccountLoadErrorMessage(caught));
    } finally {
      if (isLatestRequest(requestId)) setLoading(false);
    }
  }

  async function handleSaveRole() {
    const role = roles.find((item) => item.key === editingRoleId);
    if (!role) {
      return;
    }
    setSaving(true);
    try {
      await saveEnterpriseRole({
        roleId: role.key,
        roleCode: role.roleCode,
        roleName: role.name,
        permissions: permissionValues,
        status: role.status === '停用' ? 'disabled' : 'enabled',
      }, getEnterpriseRbacSession());
      await loadRoles(submittedQueryRef.current);
      setEditingRoleId(undefined);
      messageApi.success('角色权限已保存。');
    } catch (caught) {
      messageApi.error(getEnterpriseRoleSaveErrorMessage(caught));
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateRole(values: CreateRoleFormValues) {
    setCreating(true);
    try {
      const role = await createEnterpriseRole({
        roleId: values.roleId.trim(),
        roleName: values.roleName.trim(),
      }, getEnterpriseRbacSession());
      await loadRoles(submittedQueryRef.current);
      createForm.resetFields();
      setEditingRoleId(role.roleId);
      setPermissionValues(role.permissions);
      messageApi.success('角色已新增并刷新列表。');
    } catch (caught) {
      messageApi.error(getEnterpriseRoleCreateErrorMessage(caught));
    } finally {
      setCreating(false);
    }
  }

  async function handleDisableRole(role: RoleRow) {
    setActingRoleKey(`disable:${role.key}`);
    try {
      await disableEnterpriseRole(role.key, getEnterpriseRbacSession());
      await loadRoles(submittedQueryRef.current);
      if (editingRoleId === role.key) {
        setEditingRoleId(undefined);
        setPermissionValues([]);
      }
      messageApi.success('角色已停用并刷新列表。');
    } catch (caught) {
      messageApi.error(getEnterpriseRoleActionErrorMessage(caught));
    } finally {
      setActingRoleKey(undefined);
    }
  }

  async function handleDeleteRole(role: RoleRow) {
    setActingRoleKey(`delete:${role.key}`);
    try {
      await deleteEnterpriseRole(role.key, getEnterpriseRbacSession());
      await loadRoles(submittedQueryRef.current);
      if (editingRoleId === role.key) {
        setEditingRoleId(undefined);
        setPermissionValues([]);
      }
      messageApi.success('角色已删除并刷新列表。');
    } catch (caught) {
      messageApi.error(getEnterpriseRoleActionErrorMessage(caught));
    } finally {
      setActingRoleKey(undefined);
    }
  }

  const roleColumns: TableProps<RoleRow>['columns'] = [
    {
      title: '角色',
      dataIndex: 'name',
      key: 'name',
      width: 168,
      render: (name: string) => (
        <Space orientation="vertical" size={2}>
          <Typography.Text strong>{name}</Typography.Text>
        </Space>
      ),
    },
    {
      title: '权限摘要',
      dataIndex: 'permissions',
      key: 'permissions',
      width: 320,
      render: (permissions: EnterprisePermissionCode[]) => permissions.length ? permissions.slice(0, 3).map((code) => (
        <Tag key={code}>{permissionOptions.find((item) => item.value === code)?.label ?? code}</Tag>
      )) : '未配置权限',
    },
    {
      title: '数据范围',
      dataIndex: 'dataScope',
      key: 'dataScope',
      width: 160,
    },
    { title: '更新时间', dataIndex: 'updatedAt', key: 'updatedAt', width: 168 },
    {
      title: '操作',
      key: 'actions',
      fixed: 'right',
      width: 232,
      render: (_, row) => (
        <Space size={0} wrap>
          <Button
            type="link"
            disabled={!settingsActionPermission.enabled}
            onClick={() => {
              setEditingRoleId(row.key);
              setPermissionValues(row.permissions);
            }}
          >
            编辑权限
          </Button>
          <Popconfirm
            title="确认停用该角色？"
            description="停用失败会直接展示真实 API 返回结果。"
            okText="停用"
            cancelText="取消"
            onConfirm={() => void handleDisableRole(row)}
            disabled={!settingsActionPermission.enabled || row.status === '停用'}
          >
            <Button
              type="link"
              danger
              disabled={!settingsActionPermission.enabled || row.status === '停用'}
              loading={actingRoleKey === `disable:${row.key}`}
            >
              停用
            </Button>
          </Popconfirm>
          <Popconfirm
            title="确认删除该角色？"
            description="若命中保留角色或已绑定账号保护，会直接展示真实失败提示。"
            okText="删除"
            cancelText="取消"
            onConfirm={() => void handleDeleteRole(row)}
            disabled={!settingsActionPermission.enabled}
          >
            <Button
              type="link"
              danger
              disabled={!settingsActionPermission.enabled}
              loading={actingRoleKey === `delete:${row.key}`}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
      {messageContextHolder}
      <Space orientation="vertical" size={16} style={{ width: '100%' }}>
            <EnterpriseSearchCard<RoleFilterValues>
              form={filterForm}
              initialValues={DEFAULT_ROLE_FILTER_VALUES}
              onFinish={(values) => void loadRoles({
                keyword: values.keyword,
                page: 1,
                pageSize: INITIAL_ROLE_QUERY.pageSize,
              })}
            >
              <div className={joinEnterpriseFilterClassNames(ENTERPRISE_FILTER_ITEM_CLASS_NAME, ENTERPRISE_FILTER_ITEM_WIDE_CLASS_NAME)}>
                <Form.Item<RoleFilterValues> name="keyword" label="角色关键词">
                  <Input placeholder="搜索角色名称或编码" allowClear />
                </Form.Item>
              </div>
              <div className={ENTERPRISE_FILTER_ACTIONS_CLASS_NAME}>
                <Form.Item label=" ">
                  <Space>
                    <Button type="primary" icon={<ReloadOutlined />} htmlType="submit">查询</Button>
                    <Button
                      onClick={() => {
                        filterForm.resetFields();
                        void loadRoles(INITIAL_ROLE_QUERY);
                      }}
                    >
                      重置
                    </Button>
                  </Space>
                </Form.Item>
              </div>
            </EnterpriseSearchCard>
            <Card title="新增角色">
              <Form<CreateRoleFormValues>
                form={createForm}
                layout="vertical"
                onFinish={(values) => void handleCreateRole(values)}
              >
                <Row gutter={[16, 0]}>
                  <Col xs={24} md={10}>
                    <Form.Item
                      label="角色编码"
                      name="roleId"
                      rules={[{ required: true, message: '请输入角色编码' }]}
                    >
                      <Input placeholder="例如：enterprise_custom_recruiter" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={10}>
                    <Form.Item
                      label="角色名称"
                      name="roleName"
                      rules={[{ required: true, message: '请输入角色名称' }]}
                    >
                      <Input placeholder="例如：校园招聘专员" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={4}>
                    <Form.Item label=" ">
                      <Button
                        block
                        type="primary"
                        icon={<PlusOutlined />}
                        htmlType="submit"
                        loading={creating}
                        disabled={!settingsActionPermission.enabled}
                      >
                        新增角色
                      </Button>
                    </Form.Item>
                  </Col>
                </Row>
              </Form>
            </Card>
            <Card title="角色列表">
              {error ? <Alert type="warning" showIcon message="角色列表暂不可用" description={error} style={{ marginBottom: 16 }} /> : null}
              <Space style={{ marginBottom: 16 }}>
                <Button icon={<ReloadOutlined />} onClick={() => void loadRoles(submittedQueryRef.current)}>
                  刷新角色
                </Button>
              </Space>
              <Table
                rowKey="key"
                columns={roleColumns}
                dataSource={roles}
                loading={loading}
                pagination={{
                  current: pageInfo.page,
                  pageSize: pageInfo.pageSize,
                  total: pageInfo.totalItems,
                  showSizeChanger: false,
                  onChange: (page) => void loadRoles({ ...submittedQueryRef.current, page }),
                }}
                scroll={{ x: 980 }}
              />
            </Card>
      </Space>
      <Modal
        title={editingRoleId ? `编辑权限：${roles.find((item) => item.key === editingRoleId)?.name ?? ''}` : '编辑权限'}
        open={Boolean(editingRoleId)}
        confirmLoading={saving}
        okText="保存权限"
        cancelText="取消"
        destroyOnHidden
        onOk={() => void handleSaveRole()}
        onCancel={() => {
          if (!saving) {
            setEditingRoleId(undefined);
            setPermissionValues([]);
          }
        }}
        okButtonProps={{ disabled: !editingRoleId || !settingsActionPermission.enabled }}
      >
        <Space direction="vertical" size={12} style={{ width: '100%' }}>
          <Select
            mode="multiple"
            value={permissionValues}
            options={permissionOptions.map((item) => ({ value: item.value, label: item.label }))}
            placeholder="请选择角色权限"
            onChange={(values) => setPermissionValues(values)}
            disabled={!settingsActionPermission.enabled}
          />
        </Space>
      </Modal>
    </Space>
  );
}

function toRoleRow(role: EnterpriseRoleRecord): RoleRow {
  return {
    key: role.roleId,
    roleCode: role.roleCode,
    name: role.roleName,
    permissions: role.permissions,
    status: role.status === 'disabled' ? '停用' : '启用',
    updatedAt: role.updatedAt ?? '刚刚更新',
    menuScope: role.menuScopeLabel ?? '按权限码配置',
    dataScope: role.dataScopeLabel ?? '按企业账号范围',
  };
}
