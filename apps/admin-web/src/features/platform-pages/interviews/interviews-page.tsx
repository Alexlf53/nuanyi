'use client';

import { SearchOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Descriptions, Drawer, Form, Input, Modal, Select, Space, Table, Tabs, Tag, Timeline, Typography, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AdminPageShell } from '../shared/admin-page-shell';
import { AdminStatusBadge } from '../shared/admin-status-badge';
import { AdminTableActionButton, AdminTableActionRow } from '../shared/admin-table-action-row';
import { FilterCard } from '../shared/filter-card';
import { getAdminInterviewDetail, listAdminInterviews, recordAdminInterviewFollowup, recordAdminInterviewResult, recordAdminInterviewStatus } from './interview-module-api';
import type { AdminInterviewDetailViewModel, AdminInterviewListQuery, AdminInterviewRowViewModel } from './interview-module-api';
import { InterviewStatus } from '@nuanyi/shared-kernel';

const { Text } = Typography;

type InterviewResultFormValues = {
  result: InterviewStatus.Passed | InterviewStatus.NotPassed;
  note: string;
};

type InterviewFollowupFormValues = {
  note: string;
};

type InterviewStatusFormValues = {
  status:
    | InterviewStatus.PendingInterview
    | InterviewStatus.Passed
    | InterviewStatus.NotPassed
    | InterviewStatus.Rejected
    | InterviewStatus.Cancelled
    | InterviewStatus.Expired;
  remark?: string;
};

const detailFieldSections = [
  {
    title: undefined,
    fields: [
      ['求职者', 'candidateName'],
      ['求职者摘要', 'candidateSummary'],
      ['职位', 'jobTitle'],
      ['公司', 'companyName'],
      ['城市', 'cityLabel'],
      ['投递 ID', 'deliveryId'],
      ['来源', 'sourceLabel'],
      ['处理人', 'handlerName'],
      ['轮次', 'roundLabel'],
      ['面试时间', 'scheduledAtLabel'],
      ['面试方式', 'interviewModeLabel'],
      ['地点或链接', 'locationLabel'],
      ['联系人', 'contactName'],
      ['联系电话', 'contactMobile'],
      ['备注', 'note'],
    ] as const,
  },
  {
    title: '投递 / 候选人安全摘要',
    fields: [
      ['投递状态', ['deliverySummary', 'applicationStatusLabel']],
      ['线索状态', ['deliverySummary', 'leadStatusLabel']],
      ['投递/邀约时间', ['deliverySummary', 'submittedAtLabel']],
      ['简历快照', ['candidateMaterialSummary', 'resumeSnapshotLabel']],
      ['附件简历', ['candidateMaterialSummary', 'attachmentResumeLabel']],
      ['残疾证审核', ['candidateMaterialSummary', 'disabilityCertificationLabel']],
    ] as const,
  },
] as const;

const detailSummaryTitle = '投递 / 候选人安全摘要';

function getInterviewDetailValue(
  detail: AdminInterviewDetailViewModel,
  path: string | readonly [string, string],
): string {
  if (typeof path === 'string') {
    return detail[path as keyof AdminInterviewDetailViewModel] as string;
  }

  const [parent, child] = path;
  return (detail[parent as keyof AdminInterviewDetailViewModel] as Record<string, string>)[child];
}

export function InterviewsPage() {
  const [rows, setRows] = useState<AdminInterviewRowViewModel[]>([]);
  const [pagination, setPagination] = useState({ page: 1, pageSize: 20, totalItems: 0, totalPages: 0 });
  const [detailsById, setDetailsById] = useState<Record<string, AdminInterviewDetailViewModel>>({});
  const [filterOptions, setFilterOptions] = useState<Awaited<ReturnType<typeof listAdminInterviews>>['filterOptions']>({
    statuses: [{ value: 'all', label: '全部状态' }],
    companies: [],
    jobs: [],
    cities: [],
    handlers: [],
    sources: [],
  });
  const [readError, setReadError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedInterviewId, setSelectedInterviewId] = useState<string | null>(null);
  const [activeStatusTab, setActiveStatusTab] = useState<InterviewStatus | 'all'>('all');
  const [keyword, setKeyword] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState<AdminInterviewListQuery>({ status: 'all', page: 1, pageSize: 20 });
  const [isResultModalOpen, setIsResultModalOpen] = useState(false);
  const [isFollowupModalOpen, setIsFollowupModalOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [isSubmittingResult, setIsSubmittingResult] = useState(false);
  const [resultForm] = Form.useForm<InterviewResultFormValues>();
  const [followupForm] = Form.useForm<InterviewFollowupFormValues>();
  const [statusForm] = Form.useForm<InterviewStatusFormValues>();
  const [messageApi, contextHolder] = message.useMessage();
  const latestListRequestIdRef = useRef(0);

  const loadViewModel = useCallback(async (query: AdminInterviewListQuery, selectedId?: string | null, selectedDetail?: AdminInterviewDetailViewModel) => {
    const requestId = latestListRequestIdRef.current + 1;
    latestListRequestIdRef.current = requestId;
    setIsLoading(true);
    try {
      const viewModel = await listAdminInterviews(query);
      if (requestId !== latestListRequestIdRef.current) {
        return;
      }
      setRows(viewModel.rows);
      setFilterOptions(viewModel.filterOptions);
      const detail = selectedId ? selectedDetail ?? await getAdminInterviewDetail(selectedId) : null;
      if (requestId !== latestListRequestIdRef.current) {
        return;
      }
      setDetailsById(detail ? { [detail.interviewId]: detail } : {});
      setReadError('');
      if (selectedId) {
        setSelectedInterviewId(selectedId);
      }
      setPagination(viewModel.pagination);
    } catch (error) {
      if (requestId !== latestListRequestIdRef.current) {
        return;
      }
      setRows([]);
      setDetailsById({});
      setPagination({ page: query.page, pageSize: query.pageSize, totalItems: 0, totalPages: 0 });
      setReadError(error instanceof Error ? error.message : '面试记录读取失败，请稍后重试');
    } finally {
      if (requestId === latestListRequestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  const refreshViewModel = async (selectedId?: string | null, selectedDetail?: AdminInterviewDetailViewModel) => {
    await loadViewModel(submittedQuery, selectedId, selectedDetail);
  };

  const selectInterview = async (interviewId: string) => {
    try {
      const detail = detailsById[interviewId] ?? await getAdminInterviewDetail(interviewId);
      setDetailsById((current) => ({ ...current, [detail.interviewId]: detail }));
      setSelectedInterviewId(interviewId);
      return detail;
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : '面试详情读取失败，请稍后重试');
      return null;
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => void loadViewModel(submittedQuery), 0);

    return () => window.clearTimeout(timer);
  }, [loadViewModel, submittedQuery]);

  const selectedDetail = selectedInterviewId ? detailsById[selectedInterviewId] : null;
  const columns = useMemo<ColumnsType<AdminInterviewRowViewModel>>(
    () => [
      {
        title: '求职者 / 职位',
        dataIndex: 'candidateName',
        render: (_, row) => (
          <Space orientation="vertical" size={0}>
            <Text strong>{row.candidateName}</Text>
            <Text type="secondary">{row.jobTitle}</Text>
            <Text type="secondary">{row.candidateSummary}</Text>
          </Space>
        ),
      },
      { title: '公司', dataIndex: 'companyName' },
      { title: '城市', dataIndex: 'cityLabel' },
      {
        title: '面试安排',
        dataIndex: 'scheduledAtLabel',
        render: (_, row) => (
          <Space orientation="vertical" size={0}>
            <Text>{row.scheduledAtLabel}</Text>
            <Text type="secondary">{row.interviewModeLabel}</Text>
            <Text type="secondary">{row.locationLabel}</Text>
          </Space>
        ),
      },
      {
        title: '处理人 / 来源',
        dataIndex: 'handlerName',
        render: (_, row) => (
          <Space orientation="vertical" size={0}>
            <Text>{row.handlerName}</Text>
            <Text type="secondary">{row.sourceLabel}</Text>
          </Space>
        ),
      },
      {
        title: '状态',
        dataIndex: 'status',
        render: (_, row) => <AdminStatusBadge {...row.statusBadge} />,
      },
      {
        title: '操作',
        key: 'action',
        render: (_, row) => (
          <AdminTableActionRow>
            <AdminTableActionButton onClick={() => void selectInterview(row.interviewId)}>查看详情</AdminTableActionButton>
            <AdminTableActionButton
              onClick={() => {
                void selectInterview(row.interviewId).then((detail) => {
                  if (!detail) {
                    return;
                  }
                  followupForm.setFieldsValue({ note: detail.note });
                  setIsFollowupModalOpen(true);
                });
              }}
            >
              记录跟进
            </AdminTableActionButton>
            <AdminTableActionButton
              disabled={!row.actionViewModel.canRecordResult || isSubmittingResult}
              onClick={() => {
                void selectInterview(row.interviewId).then((detail) => {
                  if (!detail) {
                    return;
                  }
                  resultForm.resetFields();
                  setIsResultModalOpen(true);
                });
              }}
            >
              结果记录
            </AdminTableActionButton>
            <AdminTableActionButton
              onClick={() => {
                void selectInterview(row.interviewId).then((detail) => {
                  if (!detail) {
                    return;
                  }
                  statusForm.resetFields();
                  setIsStatusModalOpen(true);
                });
              }}
            >
              代录状态
            </AdminTableActionButton>
          </AdminTableActionRow>
        ),
      },
    ],
    [detailsById, followupForm, isSubmittingResult, resultForm, statusForm],
  );

  return (
    <AdminPageShell>
      {contextHolder}
      {readError ? (
        <Alert
          type="error"
          showIcon
          message="面试记录读取失败"
          description={readError}
          action={<Button size="small" onClick={() => void loadViewModel(submittedQuery)}>重试</Button>}
        />
      ) : null}
      <FilterCard>
        <Form.Item label="关键词">
          <Input
            value={keyword}
            allowClear
            placeholder="求职者、公司、职位"
            onChange={(event) => setKeyword(event.target.value)}
            onPressEnter={() => setSubmittedQuery({ keyword, status: activeStatusTab, page: 1, pageSize: submittedQuery.pageSize })}
          />
        </Form.Item>
        <Form.Item label="面试状态">
          <Select
            value={activeStatusTab}
            options={filterOptions.statuses}
            onChange={(value) => {
              setActiveStatusTab(value as InterviewStatus | 'all');
              setSubmittedQuery({ keyword, status: value as InterviewStatus | 'all', page: 1, pageSize: submittedQuery.pageSize });
            }}
          />
        </Form.Item>
        <Form.Item className="admin-filter-actions">
          <Button type="primary" icon={<SearchOutlined />} onClick={() => setSubmittedQuery({ keyword, status: activeStatusTab, page: 1, pageSize: submittedQuery.pageSize })}>查询</Button>
          <Button loading={isLoading} onClick={() => void loadViewModel(submittedQuery)}>刷新</Button>
        </Form.Item>
      </FilterCard>
      <Card title="面试列表" className="admin-fill-card admin-page-fill">
            <Tabs
              activeKey={activeStatusTab}
              items={filterOptions.statuses.map((item) => ({
                key: item.value,
                label: item.label,
              }))}
              onChange={(key) => {
                setActiveStatusTab(key as InterviewStatus | 'all');
                setSubmittedQuery({ keyword, status: key as InterviewStatus | 'all', page: 1, pageSize: submittedQuery.pageSize });
              }}
            />
            <Table
              columns={columns}
              dataSource={rows}
              loading={isLoading}
              locale={{ emptyText: '当前筛选条件下暂无面试记录' }}
              pagination={{
                current: pagination.page,
                pageSize: pagination.pageSize,
                total: pagination.totalItems,
                showSizeChanger: true,
                showTotal: (total) => `共 ${total} 条`,
              }}
              onChange={(tablePagination) => {
                setSubmittedQuery({
                  ...submittedQuery,
                  page: tablePagination.current ?? pagination.page,
                  pageSize: tablePagination.pageSize ?? pagination.pageSize,
                });
              }}
              scroll={{ x: 1080 }}
              size="middle"
            />
      </Card>
      <Drawer
        title="面试详情"
        open={Boolean(selectedDetail)}
        width={560}
        onClose={() => setSelectedInterviewId(null)}
      >
        {selectedDetail ? (
          <Space orientation="vertical" size={16} className="admin-page-stack">
            {detailFieldSections.map((section, index) => (
              <Descriptions key={section.title ?? `interview-detail-section-${index}`} title={section.title} column={1} bordered size="small">
                {index === 0 ? (
                  <Descriptions.Item label="状态"><AdminStatusBadge {...selectedDetail.statusBadge} /></Descriptions.Item>
                ) : null}
                {section.fields.map(([label, path]) => (
                  <Descriptions.Item key={label} label={label}>
                    {getInterviewDetailValue(selectedDetail, path)}
                  </Descriptions.Item>
                ))}
              </Descriptions>
            ))}
            <Descriptions title={detailSummaryTitle} column={1} bordered size="small">
              <Descriptions.Item label="当前进展">{selectedDetail.statusBadge.label}</Descriptions.Item>
              <Descriptions.Item label="面试安排">
                <Space orientation="vertical" size={0}>
                  <Text>{selectedDetail.scheduledAtLabel}</Text>
                  <Text type="secondary">{selectedDetail.interviewModeLabel}</Text>
                  <Text type="secondary">{selectedDetail.locationLabel}</Text>
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="无障碍支持">
                <Space wrap>
                  {selectedDetail.accessibilitySummary.needs.map((need) => <Tag key={need}>{need}</Tag>)}
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="支持备注">{selectedDetail.accessibilitySummary.supportNote}</Descriptions.Item>
              <Descriptions.Item label="最近跟进 / 备注">{selectedDetail.note}</Descriptions.Item>
            </Descriptions>
            <Card title="处理动作" size="small">
              <Space wrap>
                <Button
                  onClick={() => {
                    followupForm.setFieldsValue({ note: selectedDetail.note });
                    setIsFollowupModalOpen(true);
                  }}
                >
                  记录跟进
                </Button>
                <Button
                  type="primary"
                  disabled={!selectedDetail.actionViewModel.canRecordResult || isSubmittingResult}
                  onClick={() => {
                    resultForm.resetFields();
                    setIsResultModalOpen(true);
                  }}
                >
                  结果记录
                </Button>
                <Button
                  onClick={() => {
                    statusForm.resetFields();
                    setIsStatusModalOpen(true);
                  }}
                >
                  代录状态
                </Button>
              </Space>
            </Card>
            <Card title="跟进记录" size="small">
              {selectedDetail.followRecords.length ? (
                <Timeline
                  items={selectedDetail.followRecords.map((item) => ({
                    children: (
                      <Space orientation="vertical" size={0}>
                        <Text strong>{item.operator}</Text>
                        <Text type="secondary">{item.time}</Text>
                        <Text>{item.note}</Text>
                      </Space>
                    ),
                  }))}
                />
              ) : (
                <Text type="secondary">暂无跟进记录</Text>
              )}
            </Card>
            <Card title="状态时间线" size="small">
              <Timeline
                items={selectedDetail.timeline.map((item) => ({
                  children: (
                    <Space orientation="vertical" size={0}>
                      <Text strong>{item.title}</Text>
                      <Text type="secondary">{item.time}</Text>
                      <Text>{item.summary}</Text>
                    </Space>
                  ),
                }))}
              />
            </Card>
          </Space>
        ) : null}
      </Drawer>
      <Modal
        title="记录面试跟进"
        open={isFollowupModalOpen}
        okText="提交"
        cancelText="取消"
        confirmLoading={isSubmittingResult}
        onCancel={() => setIsFollowupModalOpen(false)}
        onOk={() => {
          void followupForm.validateFields().then(async (values) => {
            if (!selectedInterviewId) {
              return;
            }
            setIsSubmittingResult(true);
            try {
              const updated = await recordAdminInterviewFollowup({
                interviewId: selectedInterviewId,
                note: values.note,
              });
              await refreshViewModel(updated.interviewId, updated);
              setIsFollowupModalOpen(false);
              messageApi.success(updated.actionViewModel.safeMessage ?? '跟进备注已记录');
            } catch (error) {
              messageApi.error(error instanceof Error ? error.message : '面试跟进记录失败，请稍后重试');
            } finally {
              setIsSubmittingResult(false);
            }
          });
        }}
      >
        <Form form={followupForm} layout="vertical">
          <Form.Item
            label="跟进备注"
            name="note"
            rules={[{ required: true, message: '请填写面试跟进备注' }]}
          >
            <Input.TextArea rows={4} maxLength={200} showCount placeholder="记录最新沟通情况和后续安排" />
          </Form.Item>
        </Form>
      </Modal>
      <Modal
        title="代录面试状态"
        open={isStatusModalOpen}
        okText="提交"
        cancelText="取消"
        confirmLoading={isSubmittingResult}
        onCancel={() => setIsStatusModalOpen(false)}
        onOk={() => {
          void statusForm.validateFields().then(async (values) => {
            if (!selectedInterviewId) {
              return;
            }
            setIsSubmittingResult(true);
            try {
              const updated = await recordAdminInterviewStatus({
                interviewId: selectedInterviewId,
                status: values.status,
                remark: values.remark,
              });
              await refreshViewModel(updated.interviewId, updated);
              setIsStatusModalOpen(false);
              messageApi.success(updated.actionViewModel.safeMessage ?? '面试状态已更新');
            } catch (error) {
              messageApi.error(error instanceof Error ? error.message : '面试状态更新失败，请稍后重试');
            } finally {
              setIsSubmittingResult(false);
            }
          });
        }}
      >
        <Form form={statusForm} layout="vertical">
          <Form.Item
            label="状态"
            name="status"
            rules={[{ required: true, message: '请选择目标状态' }]}
          >
            <Select
              options={[
                { value: InterviewStatus.PendingInterview, label: '待面试' },
                { value: InterviewStatus.Passed, label: '通过' },
                { value: InterviewStatus.NotPassed, label: '未通过' },
                { value: InterviewStatus.Rejected, label: '已拒绝' },
                { value: InterviewStatus.Cancelled, label: '已取消' },
                { value: InterviewStatus.Expired, label: '已超时' },
              ]}
            />
          </Form.Item>
          <Form.Item
            label="代录原因 / 跟进内容"
            name="remark"
            rules={[{ required: true, message: '请填写代录原因或跟进内容' }]}
          >
            <Input.TextArea rows={4} maxLength={200} showCount placeholder="记录本次状态变更原因和沟通内容" />
          </Form.Item>
        </Form>
      </Modal>
      <Modal
        title="记录面试结果"
        open={isResultModalOpen}
        okText="提交"
        cancelText="取消"
        confirmLoading={isSubmittingResult}
        onCancel={() => setIsResultModalOpen(false)}
        onOk={() => {
          void resultForm.validateFields().then(async (values) => {
            if (!selectedInterviewId) {
              return;
            }
            setIsSubmittingResult(true);
            try {
              const updated = await recordAdminInterviewResult({
                interviewId: selectedInterviewId,
                result: values.result,
                note: values.note,
              });
              await refreshViewModel(updated.interviewId, updated);
              setIsResultModalOpen(false);
              messageApi.success(updated.actionViewModel.safeMessage ?? '面试结果已记录');
            } catch (error) {
              messageApi.error(error instanceof Error ? error.message : '面试结果记录失败，请稍后重试');
            } finally {
              setIsSubmittingResult(false);
            }
          });
        }}
      >
        <Form form={resultForm} layout="vertical">
          <Form.Item
            label="结果"
            name="result"
            rules={[{ required: true, message: '请选择面试结果' }]}
          >
            <Select
              options={[
                { value: InterviewStatus.Passed, label: '面试通过' },
                { value: InterviewStatus.NotPassed, label: '面试未通过' },
              ]}
            />
          </Form.Item>
          <Form.Item
            label="跟进记录"
            name="note"
            rules={[{ required: true, message: '请填写面试跟进记录' }]}
          >
            <Input.TextArea rows={4} maxLength={200} showCount placeholder="记录本次面试结果和后续处理建议" />
          </Form.Item>
        </Form>
      </Modal>
    </AdminPageShell>
  );
}
