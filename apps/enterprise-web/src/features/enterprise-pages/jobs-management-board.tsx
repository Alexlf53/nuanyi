'use client';

import {
  AuditOutlined,
  CloudUploadOutlined,
  DownCircleOutlined,
  EditOutlined,
  EyeOutlined,
  FileSearchOutlined,
  PlusOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import {
  Alert,
  Breadcrumb,
  Button,
  Card,
  Col,
  Descriptions,
  Drawer,
  Empty,
  Flex,
  Form,
  Input,
  Popconfirm,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import { useEffect, useMemo, useState } from 'react';
import type { EnterpriseSession } from '@nuanyi/shared-kernel';

import {
  createEnterpriseJobSessionContext,
  getEnterpriseJob,
  listEnterpriseJobs,
  publishEnterpriseJob,
  saveEnterpriseJobDraft,
  submitEnterpriseJobForReview,
  unpublishEnterpriseJob,
  type EnterpriseJobAction,
  type EnterpriseJobAuditStatus,
  type EnterpriseJobListQuery,
  type EnterpriseJobRecord,
  type EnterpriseJobPublishStatus,
} from './jobs/job-management-adapter';

const publishGuidelines = [
  '职位名称、薪资和工作城市需与线下招聘材料一致。',
  '涉及无障碍办公支持时，请在职位说明中写明可提供的具体条件。',
  '重新提交审核前，先处理平台返回的材料补充提醒。',
];

const auditStatusMeta: Record<EnterpriseJobAuditStatus, { label: string; color: string }> = {
  draft: { label: '草稿', color: 'default' },
  platform_pending: { label: '待平台审核', color: 'processing' },
  approved: { label: '审核通过', color: 'success' },
  rejected: { label: '审核驳回', color: 'error' },
};

const publishStatusMeta: Record<EnterpriseJobPublishStatus, { label: string; color: string }> = {
  not_published: { label: '未上架', color: 'default' },
  published: { label: '已上架', color: 'success' },
  offline: { label: '已下架', color: 'default' },
};

const actionLabelMap: Record<EnterpriseJobAction, string> = {
  view: '查看',
  edit: '编辑',
  save_draft: '保存草稿',
  submit_for_review: '提交审核',
  publish: '上架',
  unpublish: '下架',
};

const initialQuery: EnterpriseJobListQuery = {
  page: 1,
  pageSize: 10,
};

type JobEditorValues = Pick<EnterpriseJobRecord, 'title' | 'city' | 'salaryText' | 'workAddress' | 'description'>;

export function JobsManagementBoard({ session }: { session: EnterpriseSession }) {
  const [messageApi, messageContextHolder] = message.useMessage();
  const [queryForm] = Form.useForm<EnterpriseJobListQuery>();
  const [editorForm] = Form.useForm<JobEditorValues>();
  const sessionContext = useMemo(() => createEnterpriseJobSessionContext(session), [session]);
  const [jobs, setJobs] = useState<EnterpriseJobRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [apiReady, setApiReady] = useState(true);
  const [notice, setNotice] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string>();
  const [editorOpen, setEditorOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<EnterpriseJobRecord>();
  const [detailJob, setDetailJob] = useState<EnterpriseJobRecord>();
  const [saving, setSaving] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);

  const summaryItems = useMemo(() => ([
    {
      title: '在招职位',
      value: jobs.filter((job) => job.publishStatus === 'published').length,
      suffix: '个',
      icon: <FileSearchOutlined />,
    },
    {
      title: '待审核',
      value: jobs.filter((job) => job.auditStatus === 'platform_pending').length,
      suffix: '个',
      icon: <AuditOutlined />,
    },
    {
      title: '草稿',
      value: jobs.filter((job) => job.auditStatus === 'draft').length,
      suffix: '个',
      icon: <EditOutlined />,
    },
    {
      title: '已下架',
      value: jobs.filter((job) => job.publishStatus === 'offline').length,
      suffix: '个',
      icon: <DownCircleOutlined />,
    },
  ]), [jobs]);

  async function loadJobs(query: EnterpriseJobListQuery = initialQuery) {
    setLoading(true);
    setLoadError(undefined);
    try {
      const result = await listEnterpriseJobs(query, sessionContext);
      setJobs(result.items);
      setTotal(result.total);
      setApiReady(result.apiReady);
      setNotice(result.message);
    } catch (error) {
      setJobs([]);
      setTotal(0);
      setApiReady(false);
      setLoadError(error instanceof Error ? error.message : '职位列表加载失败');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let ignore = false;

    void listEnterpriseJobs(initialQuery, sessionContext)
      .then((result) => {
        if (ignore) {
          return;
        }
        setJobs(result.items);
        setTotal(result.total);
        setApiReady(result.apiReady);
        setNotice(result.message);
        setLoadError(undefined);
      })
      .catch((error: unknown) => {
        if (ignore) {
          return;
        }
        setJobs([]);
        setTotal(0);
        setApiReady(false);
        setLoadError(error instanceof Error ? error.message : '职位列表加载失败');
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [sessionContext]);

  function openCreateDrawer() {
    setEditingJob(undefined);
    editorForm.resetFields();
    setEditorOpen(true);
  }

  function openEditDrawer(job: EnterpriseJobRecord) {
    setEditingJob(job);
    editorForm.setFieldsValue({
      title: job.title,
      city: job.city,
      salaryText: job.salaryText,
      workAddress: job.workAddress,
      description: job.description,
    });
    setEditorOpen(true);
  }

  async function openDetailDrawer(job: EnterpriseJobRecord) {
    setDetailOpen(true);
    setDetailLoading(true);
    try {
      setDetailJob(await getEnterpriseJob(job.jobId, sessionContext));
    } catch (error) {
      messageApi.warning(error instanceof Error ? error.message : '职位详情暂不可用');
    } finally {
      setDetailLoading(false);
    }
  }

  async function handleSaveDraft() {
    try {
      const values = await editorForm.validateFields();
      setSaving(true);
      await saveEnterpriseJobDraft({ ...values, jobId: editingJob?.jobId }, sessionContext);
      setEditorOpen(false);
      await loadJobs(queryForm.getFieldsValue(true));
      messageApi.success('草稿已保存');
    } catch (error) {
      if (error instanceof Error) {
        messageApi.warning(error.message);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmitReviewFromEditor() {
    try {
      const values = await editorForm.validateFields();
      setSaving(true);
      const savedJob = await saveEnterpriseJobDraft({ ...values, jobId: editingJob?.jobId }, sessionContext);
      // mock 页面也按真实流程处理：提交审核后重新拉列表，避免停留在旧状态。
      await submitEnterpriseJobForReview(savedJob.jobId, sessionContext);
      setEditorOpen(false);
      await loadJobs(queryForm.getFieldsValue(true));
      messageApi.success('已提交平台审核');
    } catch (error) {
      if (error instanceof Error) {
        messageApi.warning(error.message);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleAction(action: EnterpriseJobAction, job?: EnterpriseJobRecord) {
    try {
      if (action === 'view' && job) {
        await openDetailDrawer(job);
        return;
      } else if (action === 'edit' && job) {
        openEditDrawer(job);
        return;
      } else if (action === 'save_draft') {
        openCreateDrawer();
        return;
      } else if (action === 'submit_for_review' && job) {
        await submitEnterpriseJobForReview(job.jobId, sessionContext);
      } else if (action === 'publish' && job) {
        await publishEnterpriseJob(job.jobId, sessionContext);
      } else if (action === 'unpublish' && job) {
        await unpublishEnterpriseJob(job.jobId, sessionContext);
      }

      await loadJobs(queryForm.getFieldsValue(true));
      messageApi.success(`${actionLabelMap[action]}成功`);
    } catch (error) {
      messageApi.warning(error instanceof Error ? error.message : '职位操作暂不可用');
    }
  }

  const jobColumns = [
    {
      title: '职位名称',
      dataIndex: 'title',
      key: 'title',
      width: 220,
      render: (title: string, row: EnterpriseJobRecord) => (
        <Space orientation="vertical" size={2}>
          <Typography.Text strong>{title}</Typography.Text>
          <Typography.Text type="secondary">最近更新：{row.updatedAt}</Typography.Text>
        </Space>
      ),
    },
    {
      title: '工作城市',
      dataIndex: 'city',
      key: 'city',
      width: 96,
    },
    {
      title: '薪资',
      dataIndex: 'salaryText',
      key: 'salaryText',
      width: 96,
    },
    {
      title: '投递数',
      dataIndex: 'applications',
      key: 'applications',
      width: 96,
      sorter: (a: EnterpriseJobRecord, b: EnterpriseJobRecord) => a.applications - b.applications,
    },
    {
      title: '审核 / 上架状态',
      key: 'status',
      width: 220,
      render: (_: unknown, row: EnterpriseJobRecord) => (
        <Space wrap>
          <Tag color={auditStatusMeta[row.auditStatus].color}>{auditStatusMeta[row.auditStatus].label}</Tag>
          <Tag color={publishStatusMeta[row.publishStatus].color}>{publishStatusMeta[row.publishStatus].label}</Tag>
        </Space>
      ),
    },
    {
      title: '更新时间',
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      width: 156,
    },
    {
      title: '操作',
      key: 'actions',
      width: 220,
      render: (_: unknown, row: EnterpriseJobRecord) => (
        <Space size={0} wrap>
          {row.availableActions.includes('edit') ? (
            <Button type="link" icon={<EditOutlined />} onClick={() => void handleAction('edit', row)}>
              编辑
            </Button>
          ) : null}
          {row.availableActions.includes('view') ? (
            <Button type="link" icon={<EyeOutlined />} onClick={() => void handleAction('view', row)}>
              查看
            </Button>
          ) : null}
          {row.availableActions.filter((action) => !['edit', 'view', 'save_draft'].includes(action)).map((action) => (
            action === 'unpublish' ? (
              <Popconfirm
                key={action}
                title="确认下架该职位？"
                description="下架后小程序端将不再展示该职位。"
                okText="确认下架"
                cancelText="取消"
                onConfirm={() => void handleAction(action, row)}
              >
                <Button type="link">{actionLabelMap[action]}</Button>
              </Popconfirm>
            ) : (
              <Button key={action} type="link" onClick={() => void handleAction(action, row)}>
                {actionLabelMap[action]}
              </Button>
            )
          ))}
        </Space>
      ),
    },
  ];

  return (
    <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
      {messageContextHolder}
      <Card>
        <Flex justify="space-between" align="flex-start" gap={24} wrap>
          <Space orientation="vertical" size={8}>
            <Breadcrumb items={[{ title: '企业端' }, { title: '职位管理' }]} />
            <Typography.Title level={2} style={{ margin: 0 }}>
              职位管理
            </Typography.Title>
            <Typography.Paragraph type="secondary" style={{ maxWidth: 760, margin: 0 }}>
              维护企业招聘职位、跟进平台审核结果，并快速查看每个职位的投递情况。
            </Typography.Paragraph>
          </Space>
          <Space>
            <Button icon={<CloudUploadOutlined />} disabled={!apiReady}>
              导入职位
            </Button>
            <Button type="primary" icon={<PlusOutlined />} disabled={!apiReady} onClick={openCreateDrawer}>
              发布职位
            </Button>
          </Space>
        </Flex>
      </Card>

      <Row gutter={[16, 16]}>
        {summaryItems.map((item) => (
          <Col key={item.title} xs={24} md={12} xl={6}>
            <Card>
              <Statistic title={item.title} value={item.value} suffix={item.suffix} prefix={item.icon} />
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]} align="stretch">
        <Col xs={24} xl={18}>
          <Space orientation="vertical" size={16} style={{ width: '100%' }}>
            <Card>
              <Form
                form={queryForm}
                layout="vertical"
                initialValues={initialQuery}
                onFinish={(values) => void loadJobs({ ...initialQuery, ...values })}
              >
                <Row gutter={[16, 0]}>
                  <Col xs={24} lg={8}>
                    <Form.Item label="职位关键词" name="keyword">
                      <Input placeholder="搜索职位名称、城市或负责人" allowClear />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} lg={5}>
                    <Form.Item label="职位状态" name="publishStatus">
                      <Select
                        placeholder="全部状态"
                        allowClear
                        options={[
                          { value: 'not_published', label: '未上架' },
                          { value: 'published', label: '已上架' },
                          { value: 'offline', label: '已下架' },
                        ]}
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12} lg={5}>
                    <Form.Item label="审核状态" name="auditStatus">
                      <Select
                        placeholder="全部审核状态"
                        allowClear
                        options={[
                          { value: 'draft', label: '草稿' },
                          { value: 'platform_pending', label: '待平台审核' },
                          { value: 'approved', label: '审核通过' },
                          { value: 'rejected', label: '审核驳回' },
                        ]}
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={24} lg={6}>
                    <Form.Item label=" ">
                      <Space>
                        <Button type="primary" htmlType="submit" icon={<FileSearchOutlined />}>
                          查询
                        </Button>
                        <Button
                          icon={<ReloadOutlined />}
                          onClick={() => {
                            queryForm.resetFields();
                            void loadJobs(initialQuery);
                          }}
                        >
                          重置
                        </Button>
                      </Space>
                    </Form.Item>
                  </Col>
                </Row>
              </Form>
            </Card>

            <Card
              title="职位列表"
              extra={<Typography.Text type="secondary">状态与可执行动作以后端返回为准</Typography.Text>}
            >
              {notice ? (
                <Alert
                  type="info"
                  showIcon
                  message={notice}
                  style={{ marginBottom: 16 }}
                />
              ) : null}
              {loadError ? (
                <Alert
                  type="error"
                  showIcon
                  message="职位列表加载失败"
                  description={loadError}
                  style={{ marginBottom: 16 }}
                />
              ) : null}
              <Table
                rowKey="jobId"
                columns={jobColumns}
                dataSource={jobs}
                loading={loading}
                locale={{
                  emptyText: (
                    <Empty
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                      description={apiReady ? '暂无职位数据' : '职位 API 尚未接入，暂不展示本地 mock 数据'}
                    />
                  ),
                }}
                pagination={{ pageSize: initialQuery.pageSize, total, showSizeChanger: false }}
                scroll={{ x: 1044 }}
              />
            </Card>
          </Space>
        </Col>

        <Col xs={24} xl={6}>
          <Space orientation="vertical" size={16} style={{ width: '100%' }}>
            <Card title="审核提醒">
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="职位审核提醒等待 API 返回"
              />
            </Card>

            <Card title="发布规范">
              <Space orientation="vertical" size={0} style={{ width: '100%' }}>
                {publishGuidelines.map((item, index) => (
                  <Flex
                    key={item}
                    align="flex-start"
                    gap={12}
                    style={{
                      padding: index === 0 ? '0 0 12px' : '12px 0',
                      borderBottom:
                        index === publishGuidelines.length - 1 ? 'none' : '1px solid #f0f0f0',
                    }}
                  >
                    <Typography.Text type="secondary">{index + 1}</Typography.Text>
                    <Typography.Text>{item}</Typography.Text>
                  </Flex>
                ))}
              </Space>
            </Card>
          </Space>
        </Col>
      </Row>

      <Drawer
        title={editingJob ? '编辑职位' : '发布职位'}
        width={560}
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        extra={(
          <Space>
            <Button onClick={handleSaveDraft} loading={saving}>保存草稿</Button>
            <Button type="primary" onClick={handleSubmitReviewFromEditor} loading={saving}>
              提交审核
            </Button>
          </Space>
        )}
      >
        {editingJob?.publishStatus === 'published' ? (
          <Alert
            type="warning"
            showIcon
            message="已上架职位编辑后提交审核，将按 P0 规则先从小程序下架。"
            style={{ marginBottom: 16 }}
          />
        ) : null}
        <Form form={editorForm} layout="vertical" requiredMark="optional">
          <Form.Item
            label="职位标题"
            name="title"
            rules={[{ required: true, message: '请输入职位标题' }]}
          >
            <Input placeholder="例如：客服专员" />
          </Form.Item>
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                label="工作城市"
                name="city"
                rules={[{ required: true, message: '请输入工作城市' }]}
              >
                <Input placeholder="例如：杭州" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                label="薪资范围"
                name="salaryText"
                rules={[{ required: true, message: '请输入薪资范围' }]}
              >
                <Input placeholder="例如：5-7K" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item
            label="职位工作地址"
            name="workAddress"
            rules={[{ required: true, message: '请输入职位工作地址' }]}
          >
            <Input placeholder="请输入详细地址；真实地图选点等待 API/地图能力接入" />
          </Form.Item>
          <Form.Item
            label="职位详情"
            name="description"
            rules={[{ required: true, message: '请输入职位详情' }]}
          >
            <Input.TextArea rows={5} placeholder="写明岗位职责、任职要求和无障碍支持条件" />
          </Form.Item>
        </Form>
      </Drawer>

      <Drawer
        title="职位详情"
        width={560}
        open={detailOpen}
        loading={detailLoading}
        onClose={() => setDetailOpen(false)}
      >
        {detailJob ? (
          <Space orientation="vertical" size={16} style={{ width: '100%' }}>
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="职位名称">{detailJob.title}</Descriptions.Item>
              <Descriptions.Item label="薪资范围">{detailJob.salaryText}</Descriptions.Item>
              <Descriptions.Item label="工作城市">{detailJob.city}</Descriptions.Item>
              <Descriptions.Item label="工作地址">{detailJob.workAddress}</Descriptions.Item>
              <Descriptions.Item label="审核状态">
                <Tag color={auditStatusMeta[detailJob.auditStatus].color}>
                  {auditStatusMeta[detailJob.auditStatus].label}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="上下架状态">
                <Tag color={publishStatusMeta[detailJob.publishStatus].color}>
                  {publishStatusMeta[detailJob.publishStatus].label}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="投递数">{detailJob.applications}</Descriptions.Item>
              <Descriptions.Item label="更新时间">{detailJob.updatedAt}</Descriptions.Item>
              {detailJob.rejectReason ? (
                <Descriptions.Item label="驳回原因">{detailJob.rejectReason}</Descriptions.Item>
              ) : null}
            </Descriptions>
            <Typography.Paragraph style={{ whiteSpace: 'pre-wrap' }}>
              {detailJob.description}
            </Typography.Paragraph>
          </Space>
        ) : (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无职位详情" />
        )}
      </Drawer>
    </Space>
  );
}
