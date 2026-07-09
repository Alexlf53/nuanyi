'use client';

import { CalendarOutlined, SearchOutlined } from '@ant-design/icons';
import { Button, Card, Col, Descriptions, Drawer, Form, Input, Modal, Row, Select, Space, Table, Tabs, Tag, Timeline, Typography, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useEffect, useMemo, useState } from 'react';
import { AdminPageShell } from '../shared/admin-page-shell';
import { AdminStatusBadge } from '../shared/admin-status-badge';
import { AdminTableActionButton, AdminTableActionRow } from '../shared/admin-table-action-row';
import { FilterCard } from '../shared/filter-card';
import { InfoPanel } from '../shared/info-panel';
import { listAdminInterviews, recordAdminInterviewFollowup, recordAdminInterviewResult, recordAdminInterviewStatus } from './interview-module-api';
import type { AdminInterviewDetailViewModel, AdminInterviewDisplayTab, AdminInterviewRowViewModel } from './interview-module-api';
import { InterviewStatus } from '@nuanyi/shared-kernel';

const { Paragraph, Text } = Typography;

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
    | InterviewStatus.Rejected
    | InterviewStatus.Cancelled
    | InterviewStatus.Expired;
  remark?: string;
};

const readinessPanelItems = [
  {
    key: 'interview-readiness-a',
    title: '当前判断',
    tagColor: 'gold',
    tagLabel: 'readiness',
  },
  {
    key: 'interview-readiness-b',
    title: '状态口径',
    detail: '面试状态展示复用 shared-kernel InterviewStatus meta，不在页面新增状态机，也不在页面散读原始字段推断状态。',
    tagColor: 'blue',
    tagLabel: '公共底座',
  },
  {
    key: 'interview-readiness-c',
    title: '动作边界',
    detail: '列表、详情、跟进、结果记录默认走真实 admin interview API；只有接口失败时才回退到本地 fallback。',
    tagColor: undefined,
    tagLabel: 'seam',
  },
] as const;

const interviewNextStepItems = [
  {
    key: 'interview-next-a',
    title: '列表 / 详情',
    detail: '已集中预留 admin interview list/detail request seam，后续 endpoint 定名变化只改 adapter。',
    tagColor: undefined,
    tagLabel: 'API',
  },
  {
    key: 'interview-next-b',
    title: '动作结果',
    detail: '跟进备注走 follow-records；通过/未通过继续走 mark-passed / mark-not-passed；待面试/已拒绝/已取消/已超时走 set-status。',
    tagColor: 'blue',
    tagLabel: '安全',
  },
  {
    key: 'interview-next-c',
    title: '审计摘要',
    detail: 'audit evidence 只能展示安全摘要，不代表 foundation audit-log 生产查询。',
    tagColor: 'gold',
    tagLabel: '日志',
  },
] as const;

const detailFieldSections = [
  {
    title: undefined,
    fields: [
      ['求职者', 'candidateName'],
      ['求职者摘要', 'candidateSummary'],
      ['职位', 'jobTitle'],
      ['企业', 'companyName'],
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
  const [detailsById, setDetailsById] = useState<Record<string, AdminInterviewDetailViewModel>>({});
  const [filterOptions, setFilterOptions] = useState<Awaited<ReturnType<typeof listAdminInterviews>>['filterOptions']>({
    statuses: [{ value: 'all', label: '全部状态' }],
    companies: [],
    jobs: [],
    cities: [],
    handlers: [],
    sources: [],
  });
  const [groupSummary, setGroupSummary] = useState<Awaited<ReturnType<typeof listAdminInterviews>>['groupSummary']>([]);
  const [readinessMessage, setReadinessMessage] = useState('');
  const [selectedInterviewId, setSelectedInterviewId] = useState<string | null>(null);
  const [activeStatusTab, setActiveStatusTab] = useState<AdminInterviewDisplayTab | 'all'>('pending_confirmation');
  const [isResultModalOpen, setIsResultModalOpen] = useState(false);
  const [isFollowupModalOpen, setIsFollowupModalOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [isSubmittingResult, setIsSubmittingResult] = useState(false);
  const [resultForm] = Form.useForm<InterviewResultFormValues>();
  const [followupForm] = Form.useForm<InterviewFollowupFormValues>();
  const [statusForm] = Form.useForm<InterviewStatusFormValues>();
  const [messageApi, contextHolder] = message.useMessage();

  const refreshViewModel = async (selectedId?: string | null) => {
    const viewModel = await listAdminInterviews();
    setRows(viewModel.rows);
    setDetailsById(viewModel.detailsById);
    setFilterOptions(viewModel.filterOptions);
    setGroupSummary(viewModel.groupSummary);
    setReadinessMessage(viewModel.readinessMessage);
    if (selectedId) {
      setSelectedInterviewId(selectedId);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refreshViewModel();
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const selectedDetail = selectedInterviewId ? detailsById[selectedInterviewId] : null;
  const visibleRows = useMemo(
    () => rows.filter((row) => activeStatusTab === 'all' || row.displayStatus === activeStatusTab),
    [activeStatusTab, rows],
  );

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
      { title: '企业', dataIndex: 'companyName' },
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
            <AdminTableActionButton onClick={() => setSelectedInterviewId(row.interviewId)}>查看详情</AdminTableActionButton>
            <AdminTableActionButton
              onClick={() => {
                followupForm.setFieldsValue({ note: detailsById[row.interviewId]?.note ?? '' });
                setSelectedInterviewId(row.interviewId);
                setIsFollowupModalOpen(true);
              }}
            >
              记录跟进
            </AdminTableActionButton>
            <AdminTableActionButton
              disabled={!row.actionViewModel.canRecordResult || isSubmittingResult}
              onClick={() => {
                resultForm.resetFields();
                setSelectedInterviewId(row.interviewId);
                setIsResultModalOpen(true);
              }}
            >
              结果记录
            </AdminTableActionButton>
            <AdminTableActionButton
              onClick={() => {
                statusForm.resetFields();
                setSelectedInterviewId(row.interviewId);
                setIsStatusModalOpen(true);
              }}
            >
              改状态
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
      <InfoPanel
        title="面试记录池接入边界"
        icon={<CalendarOutlined />}
        items={readinessPanelItems.map((item) => ({
          key: item.key,
          title: item.title,
          detail: item.key === 'interview-readiness-a' ? readinessMessage || '面试真实 API 字段未稳定，当前仅保留页面壳和 adapter seam。' : item.detail,
          tag: <Tag color={item.tagColor}>{item.tagLabel}</Tag>,
        }))}
      />
      <FilterCard>
        <Form.Item label="关键词"><Input prefix={<SearchOutlined />} placeholder="求职者 / 职位 / 企业" /></Form.Item>
        <Form.Item label="面试状态">
          <Select
            value={activeStatusTab}
            options={filterOptions.statuses}
            onChange={(value) => setActiveStatusTab(value as AdminInterviewDisplayTab | 'all')}
          />
        </Form.Item>
        <Form.Item label="企业"><Select placeholder="全部企业" options={[{ value: 'all', label: '全部企业' }, ...filterOptions.companies]} /></Form.Item>
        <Form.Item label="岗位"><Select placeholder="全部岗位" options={[{ value: 'all', label: '全部岗位' }, ...filterOptions.jobs]} /></Form.Item>
        <Form.Item label="城市"><Select placeholder="全部城市" options={[{ value: 'all', label: '全部城市' }, ...filterOptions.cities]} /></Form.Item>
        <Form.Item label="面试日期"><Input placeholder="待日期筛选契约" disabled /></Form.Item>
        <Form.Item label="处理人"><Select placeholder="全部处理人" options={[{ value: 'all', label: '全部处理人' }, ...filterOptions.handlers]} /></Form.Item>
        <Form.Item label="来源"><Select placeholder="全部来源" options={[{ value: 'all', label: '全部来源' }, ...filterOptions.sources]} /></Form.Item>
        <Form.Item className="admin-filter-actions"><Button type="primary" icon={<SearchOutlined />}>查询</Button></Form.Item>
      </FilterCard>
      <Row gutter={[16, 16]}>
        {groupSummary.map((item) => (
          <Col xs={24} md={8} key={item.key}>
            <Card size="small">
              <Space orientation="vertical" size={0}>
                <Text type="secondary">{item.label}</Text>
                <Text strong className="admin-stat-value">{item.count}</Text>
                <Text type="secondary">{item.description}</Text>
              </Space>
            </Card>
          </Col>
        ))}
      </Row>
      <Row gutter={[16, 16]} className="admin-page-fill">
        <Col xs={24} xl={17}>
          <Card title="面试列表" className="admin-fill-card">
            <Tabs
              activeKey={activeStatusTab}
              items={filterOptions.statuses.filter((item) => item.value !== 'all').map((item) => ({
                key: item.value,
                label: item.label,
              }))}
              onChange={(key) => setActiveStatusTab(key as AdminInterviewDisplayTab)}
            />
            <Table
              columns={columns}
              dataSource={visibleRows}
              locale={{ emptyText: '当前筛选条件下暂无面试记录，或真实 API 暂未返回数据' }}
              pagination={false}
              scroll={{ x: 1080 }}
              size="middle"
            />
          </Card>
        </Col>
        <Col xs={24} xl={7}>
          <InfoPanel
            title="后续接入清单"
            icon={<CalendarOutlined />}
            items={interviewNextStepItems.map((item) => ({
              key: item.key,
              title: item.title,
              detail: item.detail,
              tag: <Tag color={item.tagColor}>{item.tagLabel}</Tag>,
            }))}
          />
        </Col>
      </Row>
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
            <Card title="未来动作入口" size="small">
              <Space wrap>
                <Button
                  onClick={() => {
                    followupForm.setFieldsValue({ note: selectedDetail.note });
                    setIsFollowupModalOpen(true);
                  }}
                >
                  记录跟进
                </Button>
                <Button disabled title={selectedDetail.actionViewModel.disabledReason ?? undefined}>改期</Button>
                <Button disabled title={selectedDetail.actionViewModel.disabledReason ?? undefined}>标记到面</Button>
                <Button disabled title={selectedDetail.actionViewModel.disabledReason ?? undefined}>完成</Button>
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
                  改状态
                </Button>
                <Button disabled title={selectedDetail.actionViewModel.disabledReason ?? undefined}>再次邀约</Button>
              </Space>
              <Paragraph type="secondary" className="admin-inline-help">
                当前统一走真实 admin interview adapter；待面试、已拒绝、已取消、已超时已接入 set-status。
              </Paragraph>
            </Card>
            <Card title="安全摘要 / 操作时间线" size="small">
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
              await refreshViewModel(updated.interviewId);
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
        title="更新面试状态"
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
              await refreshViewModel(updated.interviewId);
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
                { value: InterviewStatus.Rejected, label: '已拒绝' },
                { value: InterviewStatus.Cancelled, label: '已取消' },
                { value: InterviewStatus.Expired, label: '已超时' },
              ]}
            />
          </Form.Item>
          <Form.Item label="备注" name="remark">
            <Input.TextArea rows={4} maxLength={200} showCount placeholder="记录本次状态变更原因" />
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
              await refreshViewModel(updated.interviewId);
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
