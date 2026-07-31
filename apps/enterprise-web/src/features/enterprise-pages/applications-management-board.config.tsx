import {
  CalendarOutlined,
  EyeOutlined,
  FileDoneOutlined,
  FileSearchOutlined,
  ReloadOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import {
  Avatar,
  Button,
  Card,
  Drawer,
  Col,
  Descriptions,
  Empty,
  Flex,
  Form,
  Input,
  Modal,
  Row,
  Select,
  Space,
  Timeline,
  Typography,
  type FormInstance,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { ReactNode } from 'react';
import { ApplicationStatus, InterviewStatus } from '@nuanyi/shared-kernel';

import { EnterpriseDetailLoading } from '../enterprise-shell/enterprise-loading-state';
import { ResumeContactRevealField } from './resume-contact-reveal-field';
import { EnterpriseDateFilter } from './filters/enterprise-time-filter';

import {
  deliveryActionReadinessCopy,
  deliveryHighestEducationOptions,
  deliveryResumeFieldLabels,
  deliveryStatusMeta,
  deliveryWorkYearsOptions,
  getVisibleDeliveryStatuses,
  resolveDeliveryStatusMeta,
  type DeliveryActionType,
  type DeliveryInterviewInviteFormValues,
  type DeliveryInterviewMethod,
  type DeliveryDetailRecord,
  type DeliveryListQuery,
  type DeliveryRecord,
  type DeliveryStatus,
  type VisibleDeliveryStatus,
} from './applications/delivery-management-adapter';
import { ApplicationActionRow, buildApplicationActionRowItems } from './applications/application-action-row';
import {
  ENTERPRISE_FILTER_ACTIONS_CLASS_NAME,
  ENTERPRISE_FILTER_ITEM_CLASS_NAME,
  ENTERPRISE_FILTER_ITEM_WIDE_CLASS_NAME,
  joinEnterpriseFilterClassNames,
} from './filters/enterprise-filter-layout';
import { EnterpriseSearchCard } from './filters/enterprise-search-card';
import {
  buildEnterpriseActionStateKey,
  isEnterpriseActionStateRunning,
} from './action-state-key';

export type DeliveryQueryFormValues = Omit<DeliveryListQuery, 'status'> & {
  status?: VisibleDeliveryStatus | 'all';
};

export const initialDeliveryQuery: DeliveryQueryFormValues = {};
export const deliveryDetailFallbackMessage = '当前仅展示公司可见的简历匹配进度。';

export const deliveryStatusOptions = [
  { label: '全部', value: 'all' },
  ...getVisibleDeliveryStatuses().map((value) => ({
    label: deliveryStatusMeta[value].label,
    value,
  })),
];

export const deliveryExperienceOptions = [
  ...deliveryWorkYearsOptions.map((value) => ({ label: value, value })),
];

export const deliveryEducationOptions = [
  ...deliveryHighestEducationOptions.map((value) => ({ label: value, value })),
];

export function getReadableBoardError(error: unknown, fallback: string) {
  if (!(error instanceof Error)) {
    return fallback;
  }

  const messageText = error.message.trim();
  if (
    !messageText
    || messageText === '加载失败'
    || messageText === '系统错误'
    || !/[\u4e00-\u9fff]/.test(messageText)
  ) {
    return fallback;
  }

  return messageText;
}

export function buildDeliveryActionKey(deliveryId: string, actionType: DeliveryActionType) {
  return buildEnterpriseActionStateKey(deliveryId, actionType);
}

export function isDeliveryActionBusy(
  runningActionKey: string | undefined,
  deliveryId: string,
  actionType?: DeliveryActionType,
) {
  if (!runningActionKey) {
    return false;
  }

  return isEnterpriseActionStateRunning(runningActionKey, deliveryId, actionType);
}

export function shouldShowDeliveryActionInfo(messageText: string) {
  return messageText.includes('功能准备中')
    || messageText.includes('需开启')
    || messageText.includes('当前状态暂不可执行该操作');
}

export function DeliveryStatusText({ status }: { status: DeliveryStatus }) {
  const meta = resolveDeliveryStatusMeta(status);
  return (
    <Space size={6}>
      <span
        aria-hidden="true"
        style={{
          display: 'inline-block',
          width: 8,
          height: 8,
          borderRadius: 999,
          background: meta.color,
        }}
      />
      <Typography.Text>{meta.label}</Typography.Text>
    </Space>
  );
}

export function DeliveryDetailSection({
  children,
  title,
}: {
  children: ReactNode;
  title: string;
}) {
  return (
    <section className="enterprise-delivery-detail-section">
      <Typography.Text strong className="enterprise-delivery-detail-section-title">
        {title}
      </Typography.Text>
      <div className="enterprise-delivery-detail-section-body">{children}</div>
    </section>
  );
}

export function buildApplicationsSummary(deliveries: DeliveryRecord[]) {
  const pending = deliveries.filter((item) => item.status === ApplicationStatus.Submitted).length;
  const invited = deliveries.filter((item) => item.status === ApplicationStatus.InterviewInvited).length;
  return {
    total: deliveries.length,
    pending,
    invited,
  };
}

export function renderApplicationsSummaryCards(summary: ReturnType<typeof buildApplicationsSummary>) {
  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} md={12} xl={6}>
        <Card>
          <Flex align="center" justify="space-between">
            <Space direction="vertical" size={2}>
              <Typography.Text type="secondary">收到简历</Typography.Text>
              <Typography.Title level={3} style={{ margin: 0 }}>{summary.total}</Typography.Title>
            </Space>
            <TeamOutlined style={{ color: '#1677ff', fontSize: 24 }} />
          </Flex>
        </Card>
      </Col>
      <Col xs={24} md={12} xl={6}>
        <Card>
          <Flex align="center" justify="space-between">
            <Space direction="vertical" size={2}>
              <Typography.Text type="secondary">待处理</Typography.Text>
              <Typography.Title level={3} style={{ margin: 0 }}>{summary.pending}</Typography.Title>
            </Space>
            <FileSearchOutlined style={{ color: '#d48806', fontSize: 24 }} />
          </Flex>
        </Card>
      </Col>
      <Col xs={24} md={12} xl={6}>
        <Card>
          <Flex align="center" justify="space-between">
            <Space direction="vertical" size={2}>
              <Typography.Text type="secondary">已邀约面试</Typography.Text>
              <Typography.Title level={3} style={{ margin: 0 }}>{summary.invited}</Typography.Title>
            </Space>
            <CalendarOutlined style={{ color: '#531dab', fontSize: 24 }} />
          </Flex>
        </Card>
      </Col>
    </Row>
  );
}

export function renderApplicationsFilterForm(input: {
  queryForm: FormInstance<DeliveryQueryFormValues>;
  resumeFieldLabels: typeof deliveryResumeFieldLabels;
  onSearch: (values: DeliveryQueryFormValues) => void;
  onReset: () => void;
}) {
  return (
    <EnterpriseSearchCard<DeliveryQueryFormValues>
      form={input.queryForm}
      initialValues={{ status: 'all' }}
      onFinish={input.onSearch}
    >
          <div className={joinEnterpriseFilterClassNames(ENTERPRISE_FILTER_ITEM_CLASS_NAME, ENTERPRISE_FILTER_ITEM_WIDE_CLASS_NAME)}>
            <Form.Item label="职位名称" name="jobTitle">
              <Input placeholder="输入职位名称" allowClear onPressEnter={() => input.queryForm.submit()} />
            </Form.Item>
          </div>
          <div className={joinEnterpriseFilterClassNames(ENTERPRISE_FILTER_ITEM_CLASS_NAME, ENTERPRISE_FILTER_ITEM_WIDE_CLASS_NAME)}>
            <Form.Item label="求职者姓名" name="candidateName">
              <Input placeholder="输入求职者姓名" allowClear onPressEnter={() => input.queryForm.submit()} />
            </Form.Item>
          </div>
          <div className={ENTERPRISE_FILTER_ITEM_CLASS_NAME}>
            <Form.Item label="投递状态" name="status">
              <Select options={deliveryStatusOptions} />
            </Form.Item>
          </div>
          <div className={ENTERPRISE_FILTER_ITEM_CLASS_NAME}>
            <Form.Item label={input.resumeFieldLabels.resumeExperience} name="resumeExperience">
              <Select allowClear placeholder={`全部${input.resumeFieldLabels.resumeExperience}`} options={deliveryExperienceOptions} />
            </Form.Item>
          </div>
          <div className={ENTERPRISE_FILTER_ITEM_CLASS_NAME}>
            <Form.Item label={input.resumeFieldLabels.resumeEducation} name="resumeEducation">
              <Select allowClear placeholder={`全部${input.resumeFieldLabels.resumeEducation}`} options={deliveryEducationOptions} />
            </Form.Item>
          </div>
          <div className={ENTERPRISE_FILTER_ACTIONS_CLASS_NAME}>
            <Form.Item label=" ">
              <Space size={8} wrap>
                <Button type="primary" htmlType="submit">查询</Button>
                <Button onClick={input.onReset}>重置</Button>
              </Space>
            </Form.Item>
          </div>
    </EnterpriseSearchCard>
  );
}

export function createApplicationsColumns(input: {
  runningActionKey?: string;
  resumeFieldLabels: typeof deliveryResumeFieldLabels;
  onOpenDetail: (record: DeliveryRecord) => Promise<void>;
  onAction: (record: DeliveryRecord, actionType: DeliveryActionType) => Promise<void>;
}): ColumnsType<DeliveryRecord> {
  return [
    {
      title: '求职者姓名',
      dataIndex: 'candidateName',
      key: 'candidateName',
      width: 150,
      render: (candidateName: string, row: DeliveryRecord) => (
        <Space direction="vertical" size={2}>
          <Typography.Text strong>{candidateName}</Typography.Text>
          <Typography.Text type="secondary">{row.maskedMobile}</Typography.Text>
        </Space>
      ),
    },
    { title: '投递职位', dataIndex: 'jobTitle', key: 'jobTitle', width: 160 },
    { title: '城市', dataIndex: 'city', key: 'city', width: 180 },
    { title: input.resumeFieldLabels.resumeEducation, dataIndex: 'resumeEducation', key: 'resumeEducation', width: 112 },
    { title: input.resumeFieldLabels.resumeExperience, dataIndex: 'resumeExperience', key: 'resumeExperience', width: 112 },
    { title: '投递时间', dataIndex: 'submittedAt', key: 'submittedAt', width: 172 },
    {
      title: '当前状态',
      dataIndex: 'status',
      key: 'status',
      width: 150,
      render: (status: DeliveryStatus) => <DeliveryStatusText status={status} />,
    },
    {
      title: '状态来源',
      dataIndex: 'statusSource',
      key: 'statusSource',
      width: 112,
    },
    {
      title: '面试结果',
      key: 'interviewState',
      width: 168,
      render: (_: unknown, row: DeliveryRecord) => row.interviewState?.label ?? '未进入面试流程',
    },
    { title: '最近更新时间', dataIndex: 'updatedAt', key: 'updatedAt', width: 172 },
    {
      title: '操作',
      key: 'actions',
      fixed: 'right',
      width: 144,
      render: (_: unknown, row: DeliveryRecord) => {
        return (
          <ApplicationActionRow
            actions={buildApplicationActionRowItems({
              copy: {
                ...deliveryActionReadinessCopy,
              },
              delivery: row,
              isBusy: (deliveryId, actionType) => isDeliveryActionBusy(input.runningActionKey, deliveryId, actionType),
              onAction: input.onAction,
              onOpenDetail: input.onOpenDetail,
            })}
          />
        );
      },
    },
  ];
}

export function renderApplicationsTableEmpty(input: {
  listErrorMessage?: string;
  submittedFilters: DeliveryQueryFormValues;
}) {
  const hasSubmittedFilters = Boolean(
    input.submittedFilters.jobTitle?.trim()
    || input.submittedFilters.candidateName?.trim()
    || (input.submittedFilters.status && input.submittedFilters.status !== 'all')
    || input.submittedFilters.resumeExperience
    || input.submittedFilters.resumeEducation,
  );

  return (
    <Empty
      image={Empty.PRESENTED_IMAGE_DEFAULT}
      description={input.listErrorMessage ?? (hasSubmittedFilters ? '暂无符合条件的简历' : '暂无收到的简历')}
    />
  );
}

export function renderDeliveryDetailContent(input: {
  detailDelivery?: DeliveryDetailRecord;
  detailErrorMessage?: string;
  detailLoading: boolean;
  activeDeliveryId?: string;
  runningActionKey?: string;
  onReloadDetail: (deliveryId: string) => Promise<void>;
  downloadingAttachmentId?: string;
  onDownloadAttachment: (attachmentId: string) => Promise<void>;
  onRevealContact: (candidateId: string, field: 'mobile' | 'wechat') => Promise<string>;
  onClose: () => void;
  onAction: (record: DeliveryRecord, actionType: DeliveryActionType) => Promise<void>;
}) {
  const { detailDelivery } = input;
  if (input.detailLoading) {
    return <EnterpriseDetailLoading />;
  }

  if (input.detailErrorMessage) {
    return (
      <Empty
        description={input.detailErrorMessage}
        image={Empty.PRESENTED_IMAGE_DEFAULT}
      >
        {input.activeDeliveryId ? (
          <Button icon={<ReloadOutlined />} onClick={() => void input.onReloadDetail(input.activeDeliveryId!)}>
            重试加载
          </Button>
        ) : null}
      </Empty>
    );
  }

  if (!detailDelivery) {
    return <Empty description="暂无简历详情" image={Empty.PRESENTED_IMAGE_DEFAULT} />;
  }

  const attachmentResumeId = detailDelivery.attachmentResumeId;
  const attachments = detailDelivery.attachments.length
    ? detailDelivery.attachments
    : attachmentResumeId && detailDelivery.attachmentResumeName
      ? [{ attachmentId: attachmentResumeId, fileName: detailDelivery.attachmentResumeName }]
      : [];

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <DeliveryDetailSection title="基础信息">
        <Descriptions column={2} size="small">
          <Descriptions.Item label="头像">
            {detailDelivery.avatarUrl ? <Avatar src={detailDelivery.avatarUrl} alt={`${detailDelivery.candidateName}头像`} /> : '暂无头像'}
          </Descriptions.Item>
          <Descriptions.Item label="姓名">{detailDelivery.candidateName}</Descriptions.Item>
          <Descriptions.Item label="手机号">
            <ResumeContactRevealField
              label="手机号"
              value={detailDelivery.mobile}
              onReveal={() => input.onRevealContact(detailDelivery.candidateId, 'mobile')}
            />
          </Descriptions.Item>
          <Descriptions.Item label="性别">{detailDelivery.gender}</Descriptions.Item>
          <Descriptions.Item label="微信号">
            <ResumeContactRevealField
              label="微信号"
              value={detailDelivery.wechat}
              onReveal={() => input.onRevealContact(detailDelivery.candidateId, 'wechat')}
            />
          </Descriptions.Item>
          <Descriptions.Item label="出生年月">{detailDelivery.birthMonth}</Descriptions.Item>
          <Descriptions.Item label="工作经验">{detailDelivery.resumeExperience}</Descriptions.Item>
          <Descriptions.Item label="最高学历">{detailDelivery.resumeEducation}</Descriptions.Item>
        </Descriptions>
      </DeliveryDetailSection>

      <DeliveryDetailSection title="求职期望">
        {detailDelivery.jobExpectations.length ? detailDelivery.jobExpectations.map((expectation) => (
          <Descriptions key={expectation.expectationId} column={2} size="small">
            <Descriptions.Item label="期望职位">{expectation.title}</Descriptions.Item>
            <Descriptions.Item label="期望城市">{expectation.cities.join('、')}</Descriptions.Item>
            <Descriptions.Item label="期望薪资">{expectation.salaryExpectation}</Descriptions.Item>
            <Descriptions.Item label="期望行业">{expectation.industries?.join('、')}</Descriptions.Item>
          </Descriptions>
        )) : <Typography.Text type="secondary">暂无求职期望</Typography.Text>}
      </DeliveryDetailSection>

      <DeliveryDetailSection title="教育经历">
        <Descriptions column={1} size="small">
          <Descriptions.Item label="教育经历">{detailDelivery.educationSummary}</Descriptions.Item>
        </Descriptions>
      </DeliveryDetailSection>

      <DeliveryDetailSection title="工作经历">
        <Descriptions column={1} size="small">
          <Descriptions.Item label="工作经历">{detailDelivery.workSummary}</Descriptions.Item>
        </Descriptions>
      </DeliveryDetailSection>

      <DeliveryDetailSection title="技能 / 个人优势">
        <Descriptions column={1} size="small">
          <Descriptions.Item label="技能 / 个人优势">{detailDelivery.skills.join('、') || '暂无'}</Descriptions.Item>
        </Descriptions>
      </DeliveryDetailSection>

      <DeliveryDetailSection title="残障认证">
        <Descriptions column={1} size="small">
          <Descriptions.Item label="认证状态">{detailDelivery.certificationStatus}</Descriptions.Item>
          <Descriptions.Item label="残障类别">{detailDelivery.disabilityType}</Descriptions.Item>
          <Descriptions.Item label="残障等级">{detailDelivery.disabilityLevel}</Descriptions.Item>
        </Descriptions>
      </DeliveryDetailSection>

      {detailDelivery.interviewResultSummary ? (
        <DeliveryDetailSection title="面试结果">
          <Descriptions column={2} size="small">
            <Descriptions.Item label="结果">
              {detailDelivery.interviewResultSummary.status === InterviewStatus.Passed ? '面试通过' : '暂未通过'}
            </Descriptions.Item>
            <Descriptions.Item label="结束时间">{detailDelivery.interviewResultSummary.concludedAt}</Descriptions.Item>
            <Descriptions.Item label="结果备注" span={2}>
              {detailDelivery.interviewResultSummary.remark ?? '暂无备注'}
            </Descriptions.Item>
          </Descriptions>
        </DeliveryDetailSection>
      ) : null}

      <DeliveryDetailSection title="附件简历">
        {attachments.length ? attachments.map((attachment) => (
          <Flex key={attachment.attachmentId} align="center" justify="space-between" gap={12} wrap>
            <Space>
              <FileDoneOutlined />
              <Typography.Text>{attachment.fileName}</Typography.Text>
            </Space>
            <Button
              loading={input.downloadingAttachmentId === attachment.attachmentId}
              onClick={() => void input.onDownloadAttachment(attachment.attachmentId)}
              icon={<EyeOutlined />}
            >
              下载附件
            </Button>
          </Flex>
        )) : <Typography.Text type="secondary">暂无附件简历</Typography.Text>}
      </DeliveryDetailSection>

      <DeliveryDetailSection title="投递职位信息">
        <Descriptions column={2} size="small">
          <Descriptions.Item label="投递职位">{detailDelivery.jobTitle}</Descriptions.Item>
          <Descriptions.Item label="职位城市">{detailDelivery.jobCity}</Descriptions.Item>
          <Descriptions.Item label="职位薪资">{detailDelivery.jobSalary}</Descriptions.Item>
          <Descriptions.Item label="投递时间">{detailDelivery.submittedAt}</Descriptions.Item>
          <Descriptions.Item label="最近更新">{detailDelivery.updatedAt}</Descriptions.Item>
          <Descriptions.Item label="负责人">{detailDelivery.owner}</Descriptions.Item>
        </Descriptions>
      </DeliveryDetailSection>

      <DeliveryDetailSection title="状态来源与处理历史">
        {detailDelivery.statusHistorySummary.length > 0 ? (
          <Timeline
            items={detailDelivery.statusHistorySummary.map((item) => ({
              key: item.historyId,
              children: (
                <Space direction="vertical" size={2}>
                  <Typography.Text strong>{item.source}</Typography.Text>
                  <Typography.Text>{`${item.fromStatus} -> ${item.toStatus}`}</Typography.Text>
                  <Typography.Text type="secondary">{`操作人：${item.operator} | 时间：${item.createdAt}`}</Typography.Text>
                  <Typography.Text type="secondary">{`备注：${item.remark}`}</Typography.Text>
                </Space>
              ),
            }))}
          />
        ) : (
          <Typography.Text type="secondary">暂无状态处理历史。</Typography.Text>
        )}
      </DeliveryDetailSection>

    </Space>
  );
}

export function renderApplicationsDetailDrawer(input: {
  open: boolean;
  detailDelivery?: DeliveryDetailRecord;
  detailErrorMessage?: string;
  detailLoading: boolean;
  activeDeliveryId?: string;
  runningActionKey?: string;
  onReloadDetail: (deliveryId: string) => Promise<void>;
  downloadingAttachmentId?: string;
  onDownloadAttachment: (attachmentId: string) => Promise<void>;
  onRevealContact: (candidateId: string, field: 'mobile' | 'wechat') => Promise<string>;
  onClose: () => void;
  onAction: (record: DeliveryRecord, actionType: DeliveryActionType) => Promise<void>;
}) {
  return (
    <Drawer
      title={
        <Flex justify="space-between" align="center" gap={16} wrap>
          <Typography.Text strong>简历详情</Typography.Text>
          {input.detailDelivery ? <DeliveryStatusText status={input.detailDelivery.status} /> : null}
        </Flex>
      }
      open={input.open}
      width={760}
      destroyOnHidden
      footer={input.detailDelivery ? (
        <ApplicationActionRow
          actions={buildApplicationActionRowItems({
            copy: {
              ...deliveryActionReadinessCopy,
            },
            delivery: input.detailDelivery,
            isBusy: (deliveryId, actionType) => isDeliveryActionBusy(input.runningActionKey, deliveryId, actionType),
            onAction: input.onAction,
          })}
          variant="footer"
        />
      ) : null}
      loading={input.detailLoading}
      onClose={input.onClose}
    >
      {renderDeliveryDetailContent(input)}
    </Drawer>
  );
}

export function renderInviteInterviewModal(input: {
  form: FormInstance<DeliveryInterviewInviteFormValues>;
  interviewMethod: DeliveryInterviewMethod;
  open: boolean;
  submitting: boolean;
  onCancel: () => void;
  onInterviewMethodChange: (method: DeliveryInterviewMethod) => void;
  onSubmit: () => void;
}) {
  return (
    <Modal
      title="发起面试邀约"
      open={input.open}
      okText="发送邀约"
      cancelText="取消"
      confirmLoading={input.submitting}
      onCancel={input.onCancel}
      onOk={input.onSubmit}
      destroyOnHidden
    >
      <Form form={input.form} layout="vertical" requiredMark={false}>
        <Form.Item
          label="面试时间"
          name="interviewTime"
          rules={[{ required: true, message: '请选择面试时间' }]}
        >
          <EnterpriseDateFilter showTime />
        </Form.Item>
        <Form.Item
          label="面试方式"
          name="interviewMethod"
          rules={[{ required: true, message: '请选择面试方式' }]}
        >
          <Select
            options={[
              { label: '线上面试', value: 'online' },
              { label: '现场面试', value: 'onsite' },
              { label: '电话沟通', value: 'phone' },
            ]}
            onChange={input.onInterviewMethodChange}
            placeholder="请选择面试方式"
          />
        </Form.Item>
        {input.interviewMethod === 'online' ? (
          <Form.Item
            label="面试链接"
            name="interviewLink"
            rules={[{ required: true, message: '请输入面试链接' }]}
          >
            <Input placeholder="请输入面试链接" />
          </Form.Item>
        ) : null}
        {input.interviewMethod === 'onsite' ? (
          <Form.Item
            label="面试地点"
            name="interviewLocation"
            rules={[{ required: true, message: '请输入面试地点' }]}
          >
            <Input placeholder="请输入面试地点" />
          </Form.Item>
        ) : null}
        <Form.Item
          label="联系人"
          name="contactName"
          rules={[{ required: true, message: '请输入联系人' }]}
        >
          <Input placeholder="请输入联系人姓名" />
        </Form.Item>
        <Form.Item
          label="联系电话"
          name="contactMobile"
          rules={[{ required: true, message: '请输入联系电话' }]}
        >
          <Input placeholder="请输入联系电话" />
        </Form.Item>
        <Form.Item
          label="备注"
          name="remark"
        >
          <Input.TextArea rows={3} maxLength={120} placeholder="可补充入场提醒或准备信息" />
        </Form.Item>
      </Form>
    </Modal>
  );
}
