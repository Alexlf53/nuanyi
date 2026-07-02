'use client';

import { EyeOutlined, SearchOutlined } from '@ant-design/icons';
import { Button, Card, Descriptions, Drawer, Empty, Form, Input, Modal, Select, Space, Table, Typography, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useEffect, useState } from 'react';
import { AdminPageShell } from '../shared/admin-page-shell';
import { AdminStatusBadge } from '../shared/admin-status-badge';
import { AdminTimeRangeFilter } from '../shared/admin-time-filter';
import {
  LEAD_POOL_API_SOURCE,
  LEAD_POOL_SEARCH_TRIGGER,
  LEAD_POOL_TABLE_SCROLL_X,
  deliveryStatusLabelMap,
  getSafeLeadPoolActionErrorMessage,
  getSafeLeadPoolReadErrorMessage,
  interviewStatusLabelMap,
  leadPoolActionMatrix,
  leadPoolApi,
  leadPoolCompletionReasonLabelMap,
  leadPoolWorkflowStatuses,
  leadSourceLabelMap,
  leadStatusBadgeMetaMap,
  leadStatusLabelMap,
} from './lead-pool-api';
import type { LeadPoolDetail, LeadPoolListQuery, LeadPoolRow, LeadPoolStatus } from './lead-pool-api';

const { Text } = Typography;

const leadStatusOptions: Array<{ label: string; value: LeadPoolStatus | 'all' }> = [
  { label: '全部状态', value: 'all' },
  ...leadPoolWorkflowStatuses.map((status) => ({ label: leadStatusLabelMap[status], value: status })),
];

const completionReasonOptions = Object.entries(leadPoolCompletionReasonLabelMap).map(([value, label]) => ({
  label,
  value,
}));

const cityOptions = [
  { label: '全部城市', value: 'all' },
  { label: '上海市', value: '上海市' },
  { label: '杭州市', value: '杭州市' },
  { label: '苏州市', value: '苏州市' },
  { label: '南京市', value: '南京市' },
  { label: '成都市', value: '成都市' },
];

type LeadPoolFilterValues = {
  keyword?: string;
  companyName?: string;
  jobTitle?: string;
  leadStatus?: LeadPoolStatus | 'all';
  city?: string;
  dateRange?: [{ format: (template: string) => string }, { format: (template: string) => string }] | null;
};

type LeadPoolFollowupFormValues = {
  note: string;
  contactTarget: 'candidate' | 'enterprise';
  nextFollowAt?: string;
};

type LeadPoolAssignFormValues = {
  assignedTo: string;
};

type LeadPoolCompleteFormValues = {
  reason: keyof typeof leadPoolCompletionReasonLabelMap;
};

function renderStatus(status: LeadPoolStatus) {
  return <AdminStatusBadge {...leadStatusBadgeMetaMap[status]} />;
}

function reconcileLeadActionDetail(actionDetail: LeadPoolDetail, refreshedDetail: LeadPoolDetail): LeadPoolDetail {
  return {
    ...refreshedDetail,
    leadStatus: actionDetail.leadStatus,
    currentStaff: actionDetail.currentStaff,
    completionReason: actionDetail.completionReason ?? refreshedDetail.completionReason,
    followRecords: actionDetail.followRecords.length > refreshedDetail.followRecords.length
      ? actionDetail.followRecords
      : refreshedDetail.followRecords,
    operationLogs: actionDetail.operationLogs.length > refreshedDetail.operationLogs.length
      ? actionDetail.operationLogs
      : refreshedDetail.operationLogs,
  };
}

function toListQuery(values: LeadPoolFilterValues): LeadPoolListQuery {
  const dateRange = values.dateRange
    ? [values.dateRange[0].format('YYYY-MM-DD'), values.dateRange[1].format('YYYY-MM-DD')] as [string, string]
    : null;

  return {
    keyword: values.keyword,
    companyName: values.companyName,
    jobTitle: values.jobTitle,
    leadStatus: values.leadStatus,
    city: values.city,
    dateRange,
  };
}

function renderTimeline(
  items: Array<{ time: string; status?: string; source?: string; operator?: string; target?: string; result?: string; action?: string; remark: string }>,
  emptyText: string,
) {
  if (!items.length) {
    return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={emptyText} />;
  }

  return (
    <ol className="admin-lead-timeline">
      {items.map((item) => (
        <li className="admin-lead-timeline-item" key={`${item.time}-${item.status ?? item.action ?? item.result ?? item.remark}`}>
          <span className="admin-lead-timeline-marker" aria-hidden="true" />
          <Space orientation="vertical" size={3} className="admin-lead-timeline-body">
            <Text strong>{item.status ?? item.action ?? item.result ?? '-'}</Text>
            <Text type="secondary">
              {item.time}
              {item.source ? ` · ${item.source}` : ''}
              {item.operator ? ` · ${item.operator}` : ''}
              {item.target ? ` · ${item.target}` : ''}
            </Text>
            <Text>{item.remark}</Text>
          </Space>
        </li>
      ))}
    </ol>
  );
}

export function LeadsPage() {
  const [rows, setRows] = useState<LeadPoolRow[]>([]);
  const [detail, setDetail] = useState<LeadPoolDetail | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [isActionSubmitting, setIsActionSubmitting] = useState(false);
  const [actionLead, setActionLead] = useState<LeadPoolRow | LeadPoolDetail | null>(null);
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [isFollowupOpen, setIsFollowupOpen] = useState(false);
  const [isCompleteOpen, setIsCompleteOpen] = useState(false);
  const [submittedQuery, setSubmittedQuery] = useState<LeadPoolListQuery>({ leadStatus: 'all', city: 'all' });
  const [form] = Form.useForm<LeadPoolFilterValues>();
  const [assignForm] = Form.useForm<LeadPoolAssignFormValues>();
  const [followupForm] = Form.useForm<LeadPoolFollowupFormValues>();
  const [completeForm] = Form.useForm<LeadPoolCompleteFormValues>();
  const [messageApi, contextHolder] = message.useMessage();

  const loadRows = async (query: LeadPoolListQuery = submittedQuery) => {
    setIsLoading(true);
    try {
      const nextRows = await leadPoolApi.list(query);
      setRows(nextRows);
    } catch (error) {
      setRows([]);
      messageApi.error(getSafeLeadPoolReadErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadRows();
    }, 0);

    return () => window.clearTimeout(timer);
    // 首屏只拉一次 mock adapter；筛选提交由查询/重置按钮显式触发。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openDetail = async (row: LeadPoolRow) => {
    setIsDetailOpen(true);
    setIsDetailLoading(true);
    setDetail(null);

    try {
      const nextDetail = await leadPoolApi.detail(row.leadId);
      setDetail(nextDetail);
    } catch (error) {
      messageApi.error(getSafeLeadPoolReadErrorMessage(error));
    } finally {
      setIsDetailLoading(false);
    }
  };

  const refreshDetail = async (leadId: string, actionDetail?: LeadPoolDetail) => {
    if (!isDetailOpen) {
      return actionDetail ?? null;
    }

    try {
      const nextDetail = await leadPoolApi.detail(leadId);
      const reconciledDetail = actionDetail
        ? reconcileLeadActionDetail(actionDetail, nextDetail)
        : nextDetail;

      setDetail(reconciledDetail);
      return reconciledDetail;
    } catch (error) {
      messageApi.error(getSafeLeadPoolReadErrorMessage(error, '详情刷新失败，请稍后重试'));
      if (actionDetail) {
        setDetail(actionDetail);
        return actionDetail;
      }

      return null;
    }
  };

  const handleSearch = () => {
    const nextQuery = toListQuery(form.getFieldsValue());
    setSubmittedQuery(nextQuery);
    void loadRows(nextQuery);
  };

  const handleReset = () => {
    const nextQuery: LeadPoolListQuery = { leadStatus: 'all', city: 'all' };

    form.resetFields();
    form.setFieldsValue({ leadStatus: 'all', city: 'all', dateRange: null });
    setSubmittedQuery(nextQuery);
    void loadRows(nextQuery);
  };

  const refreshAfterAction = async (updatedLead: LeadPoolDetail) => {
    if (isDetailOpen) {
      setDetail(updatedLead);
    }

    await loadRows(submittedQuery);
    await refreshDetail(updatedLead.leadId, updatedLead);
  };

  const runLeadAction = async (
    action: () => Promise<LeadPoolDetail>,
    successMessage: string,
  ) => {
    if (isActionSubmitting) {
      return null;
    }

    setIsActionSubmitting(true);
    try {
      const updatedLead = await action();
      messageApi.success(successMessage);
      await refreshAfterAction(updatedLead);
      return updatedLead;
    } catch (error) {
      messageApi.error(getSafeLeadPoolActionErrorMessage(error));
      return null;
    } finally {
      setIsActionSubmitting(false);
    }
  };

  const openAssign = (row: LeadPoolRow | LeadPoolDetail) => {
    setActionLead(row);
    assignForm.setFieldsValue({ assignedTo: row.currentStaff === '待分配' ? 'platform-auditor-demo' : row.currentStaff });
    setIsAssignOpen(true);
  };

  const openFollowup = (row: LeadPoolRow | LeadPoolDetail) => {
    setActionLead(row);
    followupForm.resetFields();
    followupForm.setFieldValue('contactTarget', 'candidate');
    setIsFollowupOpen(true);
  };

  const openComplete = (row: LeadPoolRow | LeadPoolDetail) => {
    setActionLead(row);
    completeForm.resetFields();
    setIsCompleteOpen(true);
  };

  const submitAssign = async () => {
    const values = await assignForm.validateFields();

    if (!actionLead) {
      return;
    }

    const updatedLead = await runLeadAction(
      () => leadPoolApi.assign({ leadId: actionLead.leadId, assignedTo: values.assignedTo }),
      '分配成功',
    );

    if (updatedLead) {
      setIsAssignOpen(false);
      setActionLead(null);
    }
  };

  const submitFollowup = async () => {
    const values = await followupForm.validateFields();

    if (!actionLead) {
      return;
    }

    const updatedLead = await runLeadAction(
      () =>
      leadPoolApi.followup({
        leadId: actionLead.leadId,
        contactTarget: values.contactTarget,
        note: values.note,
        nextFollowAt: values.nextFollowAt,
      }),
      '跟进已记录',
    );

    if (updatedLead) {
      setIsFollowupOpen(false);
      setActionLead(null);
    }
  };

  const submitComplete = async () => {
    const values = await completeForm.validateFields();

    if (!actionLead) {
      return;
    }

    const updatedLead = await runLeadAction(
      () =>
      leadPoolApi.complete({
        leadId: actionLead.leadId,
        reason: values.reason,
      }),
      '已完单',
    );

    if (updatedLead) {
      setIsCompleteOpen(false);
      setActionLead(null);
    }
  };

  const renderLeadActions = (row: LeadPoolRow | LeadPoolDetail) => (
    <Space size={8} className="admin-table-action-row">
      {leadPoolActionMatrix[row.leadStatus].map((action) => {
        if (action === 'view') {
          return (
            <Button key="view" type="link" icon={<EyeOutlined />} onClick={() => void openDetail(row)}>
              查看
            </Button>
          );
        }
        if (action === 'assign' || action === 'reassign') {
          return (
            <Button key={action} type="link" disabled={isActionSubmitting} onClick={() => openAssign(row)}>
              {action === 'assign' ? '分配' : '再次分配'}
            </Button>
          );
        }
        if (action === 'followup') {
          return (
            <Button key="followup" type="link" disabled={isActionSubmitting} onClick={() => openFollowup(row)}>
              {row.leadStatus === 'following' ? '继续跟进' : '跟进'}
            </Button>
          );
        }

        return (
          <Button key="complete" type="link" disabled={isActionSubmitting} onClick={() => openComplete(row)}>
            完单
          </Button>
        );
      })}
    </Space>
  );

  const columns: ColumnsType<LeadPoolRow> = [
    {
      title: '求职者',
      dataIndex: 'candidateName',
      width: 150,
      render: (candidateName: string, row) => (
        <Space orientation="vertical" size={0}>
          <Text strong>{candidateName}</Text>
          <Text type="secondary">{row.maskedMobile}</Text>
        </Space>
      ),
    },
    { title: '投递职位', dataIndex: 'jobTitle', width: 180, ellipsis: true },
    { title: '企业名称', dataIndex: 'companyName', width: 220, ellipsis: true },
    { title: '城市', dataIndex: 'city', width: 100 },
    {
      title: '当前状态',
      dataIndex: 'leadStatus',
      width: 150,
      render: renderStatus,
    },
    {
      title: '简历匹配状态',
      dataIndex: 'applicationStatus',
      width: 150,
      render: (applicationStatus) => deliveryStatusLabelMap[applicationStatus as keyof typeof deliveryStatusLabelMap],
    },
    {
      title: '当前状态持续时间',
      dataIndex: 'statusDurationLabel',
      width: 150,
      render: (statusDurationLabel: string, row) => (
        <Text type={row.isResumeSlaOverdue ? 'danger' : undefined}>{statusDurationLabel}</Text>
      ),
    },
    {
      title: '来源',
      dataIndex: 'source',
      width: 110,
      render: (source) => leadSourceLabelMap[source as keyof typeof leadSourceLabelMap],
    },
    { title: '投递时间', dataIndex: 'appliedAt', width: 160 },
    { title: '最近更新时间', dataIndex: 'updatedAt', width: 160 },
    {
      title: '操作',
      key: 'action',
      width: 230,
      render: (_, row) => renderLeadActions(row),
    },
  ];

  return (
    <AdminPageShell>
      {contextHolder}
      <Card className="admin-page-fill">
        <div className="admin-list-toolbar">
          <Form
            className="admin-lead-filter-form"
            form={form}
            initialValues={{ leadStatus: 'all', city: 'all' }}
            layout="vertical"
          >
            <div className="admin-lead-filter-grid">
              <Form.Item label="求职者姓名/手机号" name="keyword">
                <Input
                  allowClear
                  prefix={<SearchOutlined />}
                  placeholder="姓名或脱敏手机号"
                  onPressEnter={handleSearch}
                />
              </Form.Item>
              <Form.Item label="企业名称" name="companyName">
                <Input allowClear placeholder="输入企业名称" onPressEnter={handleSearch} />
              </Form.Item>
              <Form.Item label="职位名称" name="jobTitle">
                <Input allowClear placeholder="输入职位名称" onPressEnter={handleSearch} />
              </Form.Item>
              <Form.Item label="线索状态" name="leadStatus">
                <Select options={leadStatusOptions} />
              </Form.Item>
              <Form.Item label="城市" name="city">
                <Select options={cityOptions} />
              </Form.Item>
              <Form.Item label="投递时间" name="dateRange">
                <AdminTimeRangeFilter />
              </Form.Item>
            </div>
            <Space.Compact>
              <Button type="primary" onClick={handleSearch}>
                查询
              </Button>
              <Button onClick={handleReset}>重置</Button>
            </Space.Compact>
          </Form>
        </div>
        <Table
          columns={columns}
          dataSource={rows}
          loading={isLoading}
          locale={{
            emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无投递线索" />,
          }}
          pagination={{ pageSize: 10, showSizeChanger: false }}
          rowKey="leadId"
          scroll={{ x: LEAD_POOL_TABLE_SCROLL_X }}
          size="middle"
          tableLayout="fixed"
        />
      </Card>

      <Drawer
        title="线索详情"
        open={isDetailOpen}
        size="large"
        rootClassName="admin-lead-detail-drawer"
        onClose={() => setIsDetailOpen(false)}
        footer={
          <Space className="admin-detail-footer">
            {detail ? renderLeadActions(detail) : null}
          </Space>
        }
      >
        {isDetailLoading ? (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="正在加载线索详情" />
        ) : detail ? (
          <Space orientation="vertical" size={16} className="admin-detail-stack">
            <Card size="small" title="求职者与简历摘要">
              <Descriptions column={2} size="small">
                <Descriptions.Item label="求职者">{detail.candidateName}</Descriptions.Item>
                <Descriptions.Item label="手机号">{detail.maskedMobile}</Descriptions.Item>
                <Descriptions.Item label="期望城市">{detail.resumeSummary.expectedCity}</Descriptions.Item>
                <Descriptions.Item label="期望岗位">{detail.resumeSummary.expectedRole}</Descriptions.Item>
                <Descriptions.Item label="学历/专业">{detail.resumeSummary.education}</Descriptions.Item>
                <Descriptions.Item label="简历完整度">{detail.resumeSummary.completeness}</Descriptions.Item>
                <Descriptions.Item label="经验摘要" span={2}>{detail.resumeSummary.experience}</Descriptions.Item>
                <Descriptions.Item label="无障碍需求" span={2}>
                  <Space size={[6, 6]} wrap>
                    {detail.resumeSummary.accessibilityNeeds.map((tag) => (
                      <span className="admin-lead-plain-tag" key={tag}>{tag}</span>
                    ))}
                  </Space>
                </Descriptions.Item>
                <Descriptions.Item label="附件简历" span={2}>{detail.resumeSummary.attachmentResume}</Descriptions.Item>
              </Descriptions>
            </Card>
            <Card size="small" title="投递与职位信息">
              <Descriptions column={2} size="small">
                <Descriptions.Item label="职位">{detail.jobTitle}</Descriptions.Item>
                <Descriptions.Item label="企业">{detail.companyName}</Descriptions.Item>
                <Descriptions.Item label="线索状态">{leadStatusLabelMap[detail.leadStatus]}</Descriptions.Item>
                <Descriptions.Item label="简历匹配状态">{deliveryStatusLabelMap[detail.applicationStatus]}</Descriptions.Item>
                <Descriptions.Item label="状态持续时间">
                  <Text type={detail.isResumeSlaOverdue ? 'danger' : undefined}>{detail.statusDurationLabel}</Text>
                </Descriptions.Item>
                <Descriptions.Item label="面试状态">
                  {detail.interviewStatus ? interviewStatusLabelMap[detail.interviewStatus] : '暂无面试记录'}
                </Descriptions.Item>
                <Descriptions.Item label="完单原因">{detail.completionReason ?? '-'}</Descriptions.Item>
                <Descriptions.Item label="薪资">{detail.jobInfo.salary}</Descriptions.Item>
                <Descriptions.Item label="工作城市">{detail.city}</Descriptions.Item>
                <Descriptions.Item label="详细地址" span={2}>{detail.jobInfo.address}</Descriptions.Item>
              </Descriptions>
            </Card>
            <Card size="small" title="投递记录">
              {renderTimeline(detail.deliveryRecord, '暂无投递记录')}
            </Card>
            <Card size="small" title="跟进记录占位">
              {renderTimeline(detail.followRecords, '等待真实 API 返回跟进记录')}
            </Card>
            <Card size="small" title="操作日志占位">
              {renderTimeline(detail.operationLogs, '等待真实 API 返回操作日志')}
            </Card>
          </Space>
        ) : (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="请选择线索查看详情" />
        )}
      </Drawer>
      <Modal
        title={actionLead?.leadStatus === 'pending_assignment' ? '分配线索' : '再次分配'}
        open={isAssignOpen}
        okText="提交"
        cancelText="取消"
        confirmLoading={isActionSubmitting}
        cancelButtonProps={{ disabled: isActionSubmitting }}
        onCancel={() => {
          if (!isActionSubmitting) {
            setIsAssignOpen(false);
          }
        }}
        onOk={() => void submitAssign()}
      >
        <Form form={assignForm} layout="vertical">
          <Form.Item
            label="分配给"
            name="assignedTo"
            rules={[{ required: true, message: '请输入分配对象' }]}
          >
            <Input placeholder="输入客服或运营人员标识" maxLength={60} />
          </Form.Item>
        </Form>
      </Modal>
      <Modal
        title={actionLead?.leadStatus === 'following' ? '继续跟进' : '录入跟进'}
        open={isFollowupOpen}
        okText="提交"
        cancelText="取消"
        confirmLoading={isActionSubmitting}
        cancelButtonProps={{ disabled: isActionSubmitting }}
        onCancel={() => {
          if (!isActionSubmitting) {
            setIsFollowupOpen(false);
          }
        }}
        onOk={() => void submitFollowup()}
      >
        <Form form={followupForm} layout="vertical">
          <Form.Item
            label="跟进对象"
            name="contactTarget"
            rules={[{ required: true, message: '请选择跟进对象' }]}
          >
            <Select
              options={[
                { label: '求职者', value: 'candidate' },
                { label: '企业', value: 'enterprise' },
              ]}
            />
          </Form.Item>
          <Form.Item
            label="跟进内容"
            name="note"
            rules={[{ required: true, message: '请录入跟进内容' }]}
          >
            <Input.TextArea rows={5} placeholder="记录本次跟进内容" maxLength={500} showCount />
          </Form.Item>
          <Form.Item label="下次跟进时间" name="nextFollowAt">
            <Input placeholder="如 2026-07-03 10:00" />
          </Form.Item>
        </Form>
      </Modal>
      <Modal
        title="完单"
        open={isCompleteOpen}
        okText="提交"
        cancelText="取消"
        confirmLoading={isActionSubmitting}
        cancelButtonProps={{ disabled: isActionSubmitting }}
        onCancel={() => {
          if (!isActionSubmitting) {
            setIsCompleteOpen(false);
          }
        }}
        onOk={() => void submitComplete()}
      >
        <Form form={completeForm} layout="vertical">
          <Form.Item
            label="完单原因"
            name="reason"
            rules={[{ required: true, message: '请选择完单原因' }]}
          >
            <Select placeholder="选择完单原因" options={completionReasonOptions} />
          </Form.Item>
          <Form.Item
            label="备注"
            extra="当前 API 只保存完单原因，备注不随本次完单提交。"
          >
            <Input.TextArea
              rows={4}
              placeholder="不随本次完单提交"
              disabled
            />
          </Form.Item>
        </Form>
      </Modal>
      <span hidden data-api-source={LEAD_POOL_API_SOURCE} data-search-trigger={LEAD_POOL_SEARCH_TRIGGER} />
    </AdminPageShell>
  );
}
