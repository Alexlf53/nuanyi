'use client';

import { Button, Card, Drawer, Empty, Form, Input, Space, Table, Tabs, Typography, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useEffect, useState } from 'react';
import { AdminStatusBadge } from '../shared/admin-status-badge';
import { AdminTableActionRow } from '../shared/admin-table-action-row';
import { buildAdminTabItems, withAdminTabCounts, type AdminTabCountMap } from '../shared/admin-tabs';
import { AdminTimeRangeFilter } from '../shared/admin-time-filter';
import {
  ReviewDetailSections,
  ReviewDetailText,
  type ReviewDetailSection,
} from '../shared/review-detail-display';
import { ReviewLogDrawer } from '../shared/review-log-drawer';
import {
  DISABILITY_CERTIFICATION_AUDIT_PENDING_CONTRACT,
  DISABILITY_CERTIFICATION_AUDIT_SOURCE,
  DISABILITY_CERTIFICATION_AUDIT_TABLE_SCROLL_X,
  disabilityCertificationAuditApi,
  disabilityCertificationAuditTabs,
  disabilityCertificationStatusMetaMap,
  getSafeDisabilityCertificationAuditErrorMessage,
  type DisabilityCertificationAuditDetail,
  type DisabilityCertificationAuditListQuery,
  type DisabilityCertificationAuditRow,
  type DisabilityCertificationAuditStatus,
  type DisabilityCertificationAuditTabKey,
} from './disability-certification-audit-api';

const { Text } = Typography;
const MATERIAL_PENDING_COPY = '材料待 API 接入后展示，不提供 mock 文件链接。' as const;

type DisabilityCertificationFilterValues = {
  keyword?: string;
  dateRange?: [{ format: (template: string) => string }, { format: (template: string) => string }] | null;
};

function renderAuditStatus(status: DisabilityCertificationAuditStatus) {
  return <AdminStatusBadge {...disabilityCertificationStatusMetaMap[status]} />;
}

function buildDisabilityCertificationLogDetail(detail: DisabilityCertificationAuditDetail) {
  return {
    profileFields: [
      { key: 'applicantName', label: '姓名', value: detail.applicantName },
      { key: 'maskedMobile', label: '手机号', value: detail.maskedMobile },
      { key: 'maskedCertificateNumber', label: '证件号', value: detail.maskedCertificateNumber, wide: true },
    ],
    logs: [],
    pagination: {
      page: 1,
      pageSize: 10,
      total: 0,
    },
  };
}

function toListQuery(values: DisabilityCertificationFilterValues): DisabilityCertificationAuditListQuery {
  const dateRange = values.dateRange
    ? [values.dateRange[0].format('YYYY-MM-DD'), values.dateRange[1].format('YYYY-MM-DD')] as [string, string]
    : null;

  return {
    keyword: values.keyword,
    dateRange,
  };
}

function buildDisabilityCertificationDetailSections(detail: DisabilityCertificationAuditDetail): ReviewDetailSection[] {
  return [
    {
      title: '认证人信息',
      fields: [
        { key: 'applicantName', label: '姓名', value: detail.applicantName },
        { key: 'maskedMobile', label: '手机号', value: detail.maskedMobile },
        { key: 'maskedCertificateNumber', label: '证件号', value: detail.maskedCertificateNumber, span: 2 },
      ],
    },
    {
      title: '证件信息',
      fields: [
        { key: 'disabilityCategory', label: '残疾类别', value: detail.disabilityCategory },
        { key: 'disabilityLevel', label: '残疾等级', value: detail.disabilityLevel },
        { key: 'certificateIssuedAt', label: '签发日期', value: detail.certificateIssuedAt },
        { key: 'certificateValidUntil', label: '证件有效期', value: detail.certificateValidUntil },
      ],
    },
    {
      title: '证明材料',
      fields: [
        {
          key: 'materialFileName',
          label: '残疾人证明材料',
          span: 2,
          value: (
            <ReviewDetailText preserveLineBreaks>
              {`${detail.materialFileName}\n${MATERIAL_PENDING_COPY}`}
            </ReviewDetailText>
          ),
        },
        {
          key: 'identityProofFileName',
          label: '身份材料',
          span: 2,
          value: (
            <ReviewDetailText preserveLineBreaks>
              {`${detail.identityProofFileName}\n${MATERIAL_PENDING_COPY}`}
            </ReviewDetailText>
          ),
        },
      ],
    },
    {
      title: '提交与审核备注',
      fields: [
        { key: 'submittedAt', label: '提交时间', value: detail.submittedAt },
        { key: 'submittedChannel', label: '提交来源', value: detail.submittedChannel },
        { key: 'reviewRemark', label: '审核备注', value: <ReviewDetailText preserveLineBreaks>{detail.reviewRemark}</ReviewDetailText>, span: 2 },
        { key: 'certificationNote', label: '材料说明', value: <ReviewDetailText preserveLineBreaks>{detail.certificationNote}</ReviewDetailText>, span: 2 },
      ],
    },
  ];
}

export function DisabilityCertificationAuditPage() {
  const [rows, setRows] = useState<DisabilityCertificationAuditRow[]>([]);
  const [activeTabKey, setActiveTabKey] = useState<DisabilityCertificationAuditTabKey>('pending');
  const [tabCounts, setTabCounts] = useState<AdminTabCountMap<DisabilityCertificationAuditTabKey>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [detail, setDetail] = useState<DisabilityCertificationAuditDetail | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [reviewingCertificationId, setReviewingCertificationId] = useState<string | null>(null);
  const [logDetail, setLogDetail] = useState<DisabilityCertificationAuditDetail | null>(null);
  const [isLogOpen, setIsLogOpen] = useState(false);
  const [submittedQuery, setSubmittedQuery] = useState<DisabilityCertificationAuditListQuery>({ status: 'pending' });
  const [form] = Form.useForm<DisabilityCertificationFilterValues>();
  const [messageApi, contextHolder] = message.useMessage();

  const loadRows = async (query: DisabilityCertificationAuditListQuery = submittedQuery) => {
    setIsLoading(true);
    try {
      const nextRows = await disabilityCertificationAuditApi.list(query);
      setRows(nextRows);
    } catch (error) {
      setRows([]);
      messageApi.error(getSafeDisabilityCertificationAuditErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const refreshTabCounts = async () => {
    const allRows = await disabilityCertificationAuditApi.list({ status: 'all' });

    setTabCounts({
      all: allRows.length,
      pending: allRows.filter((row) => row.status === 'pending_review').length,
      approved: allRows.filter((row) => row.status === 'approved').length,
      rejected: allRows.filter((row) => row.status === 'rejected').length,
    });
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadRows();
      void refreshTabCounts();
    }, 0);

    return () => window.clearTimeout(timer);
    // 首屏只拉一次页面壳 mock adapter；筛选提交由查询/重置/Tab 切换显式触发。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTabChange = (key: string) => {
    const nextTab = key as DisabilityCertificationAuditTabKey;
    const nextQuery = { ...submittedQuery, status: nextTab };

    setActiveTabKey(nextTab);
    setSubmittedQuery(nextQuery);
    void loadRows(nextQuery);
  };

  const handleSearch = () => {
    const nextQuery = toListQuery(form.getFieldsValue());

    nextQuery.status = activeTabKey;
    setSubmittedQuery(nextQuery);
    void loadRows(nextQuery);
  };

  const handleReset = () => {
    const nextQuery: DisabilityCertificationAuditListQuery = { status: 'pending' };

    form.resetFields();
    form.setFieldsValue({ dateRange: null });
    setActiveTabKey('pending');
    setSubmittedQuery(nextQuery);
    void loadRows(nextQuery);
  };

  const refreshAfterReview = async (updatedDetail: DisabilityCertificationAuditDetail) => {
    if (detail?.key === updatedDetail.key) {
      setDetail(updatedDetail);
    }

    await loadRows(submittedQuery);
    await refreshTabCounts();
  };

  const runReviewAction = async (
    row: DisabilityCertificationAuditRow | DisabilityCertificationAuditDetail,
    action: 'approve' | 'reject',
  ) => {
    if (row.status !== 'pending_review' || reviewingCertificationId) {
      return;
    }

    setReviewingCertificationId(row.key);
    try {
      const updatedDetail = action === 'approve'
        ? await disabilityCertificationAuditApi.approve(row.key)
        : await disabilityCertificationAuditApi.reject(row.key);

      messageApi.success(action === 'approve' ? '已通过' : '已驳回');
      await refreshAfterReview(updatedDetail);
    } catch (error) {
      messageApi.error(getSafeDisabilityCertificationAuditErrorMessage(error, '审核操作失败，请稍后重试'));
    } finally {
      setReviewingCertificationId(null);
    }
  };

  const openDetail = async (row: DisabilityCertificationAuditRow) => {
    setIsDetailOpen(true);
    setIsDetailLoading(true);
    setDetail(null);

    try {
      const nextDetail = await disabilityCertificationAuditApi.detail(row.key);
      setDetail(nextDetail);
    } catch (error) {
      messageApi.error(getSafeDisabilityCertificationAuditErrorMessage(error, '认证详情加载失败，请稍后重试'));
    } finally {
      setIsDetailLoading(false);
    }
  };

  const openLog = async (row: DisabilityCertificationAuditRow) => {
    setIsLogOpen(true);
    setLogDetail(null);

    try {
      const nextDetail = await disabilityCertificationAuditApi.detail(row.key);
      setLogDetail(nextDetail);
    } catch (error) {
      messageApi.error(getSafeDisabilityCertificationAuditErrorMessage(error, '审核日志加载失败，请稍后重试'));
    }
  };

  const columns: ColumnsType<DisabilityCertificationAuditRow> = [
    {
      title: '认证人',
      dataIndex: 'applicantName',
      width: 160,
      render: (applicantName: string, row) => (
        <Space orientation="vertical" size={0}>
          <Text strong>{applicantName}</Text>
          <Text type="secondary">{row.maskedMobile}</Text>
        </Space>
      ),
    },
    { title: '证件号', dataIndex: 'maskedCertificateNumber', width: 190 },
    { title: '残疾类别', dataIndex: 'disabilityCategory', width: 130 },
    { title: '残疾等级', dataIndex: 'disabilityLevel', width: 110 },
    { title: '证件有效期', dataIndex: 'certificateValidUntil', width: 140 },
    { title: '提交时间', dataIndex: 'submittedAt', width: 170 },
    {
      title: '审核状态',
      dataIndex: 'status',
      width: 130,
      render: renderAuditStatus,
    },
    {
      title: '操作',
      key: 'action',
      width: 220,
      render: (_, row) => (
        <AdminTableActionRow>
          <Button type="link" onClick={() => void openDetail(row)}>
            查看
          </Button>
          <Button type="link" onClick={() => void openLog(row)}>
            日志
          </Button>
          <Button
            type="link"
            disabled={row.status !== 'pending_review' || reviewingCertificationId === row.key}
            loading={reviewingCertificationId === row.key}
            onClick={() => void runReviewAction(row, 'approve')}
          >
            通过
          </Button>
          <Button
            danger
            type="link"
            disabled={row.status !== 'pending_review' || reviewingCertificationId === row.key}
            onClick={() => void runReviewAction(row, 'reject')}
          >
            驳回
          </Button>
        </AdminTableActionRow>
      ),
    },
  ];

  return (
    <>
      {contextHolder}
      <Card className="admin-page-fill">
        <div className="admin-list-toolbar">
          <div className="admin-filter-section">
            <Form
              form={form}
              layout="vertical"
            >
              <div className="admin-list-filter-row">
                <Form.Item label="姓名/手机号/证件号" name="keyword">
                  <Input
                    allowClear
                    className="admin-list-search"
                    placeholder="输入姓名或脱敏信息"
                    onPressEnter={handleSearch}
                  />
                </Form.Item>
                <Form.Item label="提交时间" name="dateRange">
                  <AdminTimeRangeFilter />
                </Form.Item>
                <Space.Compact className="admin-filter-actions">
                  <Button type="primary" onClick={handleSearch}>
                    查询
                  </Button>
                  <Button onClick={handleReset}>
                    重置
                  </Button>
                </Space.Compact>
              </div>
            </Form>
          </div>
          <Tabs
            activeKey={activeTabKey}
            items={buildAdminTabItems(withAdminTabCounts(disabilityCertificationAuditTabs, tabCounts))}
            onChange={handleTabChange}
          />
        </div>
        <Table
          columns={columns}
          dataSource={rows}
          loading={isLoading}
          locale={{
            emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无残疾证审核记录" />,
          }}
          pagination={{ pageSize: 10, showSizeChanger: false }}
          rowKey="key"
          scroll={{ x: DISABILITY_CERTIFICATION_AUDIT_TABLE_SCROLL_X }}
          size="middle"
          tableLayout="fixed"
        />
      </Card>

      <Drawer
        title="残疾证审核详情"
        open={isDetailOpen}
        size="large"
        rootClassName="admin-review-detail-drawer"
        footer={
          <Space className="admin-detail-footer">
            <Button
              type="primary"
              disabled={!detail || detail.status !== 'pending_review' || reviewingCertificationId === detail.key}
              loading={!!detail && reviewingCertificationId === detail.key}
              onClick={() => detail ? void runReviewAction(detail, 'approve') : undefined}
            >
              通过
            </Button>
            <Button
              danger
              disabled={!detail || detail.status !== 'pending_review' || reviewingCertificationId === detail.key}
              onClick={() => detail ? void runReviewAction(detail, 'reject') : undefined}
            >
              驳回
            </Button>
          </Space>
        }
        extra={detail ? renderAuditStatus(detail.status) : null}
        onClose={() => setIsDetailOpen(false)}
      >
        {isDetailLoading ? (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="正在加载认证详情" />
        ) : detail ? (
          <ReviewDetailSections sections={buildDisabilityCertificationDetailSections(detail)} cardSize="small" />
        ) : (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="请选择认证记录查看详情" />
        )}
      </Drawer>

      <ReviewLogDrawer
        title="残疾证审核日志"
        open={isLogOpen}
        onClose={() => setIsLogOpen(false)}
        profileTitle="认证人资料"
        logAriaLabel="残疾证审核日志列表"
        emptyDetailDescription="请选择认证记录查看审核日志"
        emptyLogsDescription="暂无审核日志，待 API 接入"
        onPageChange={() => undefined}
        detail={logDetail ? buildDisabilityCertificationLogDetail(logDetail) : null}
      />

      <span
        hidden
        data-audit-source={DISABILITY_CERTIFICATION_AUDIT_SOURCE}
        data-audit-contract={DISABILITY_CERTIFICATION_AUDIT_PENDING_CONTRACT.auditType}
        data-list-contract={DISABILITY_CERTIFICATION_AUDIT_PENDING_CONTRACT.listEndpoint}
        data-detail-contract={DISABILITY_CERTIFICATION_AUDIT_PENDING_CONTRACT.detailEndpoint}
        data-logs-contract={DISABILITY_CERTIFICATION_AUDIT_PENDING_CONTRACT.logsEndpoint}
        data-review-contract={DISABILITY_CERTIFICATION_AUDIT_PENDING_CONTRACT.reviewEndpoint}
        data-material-contract={DISABILITY_CERTIFICATION_AUDIT_PENDING_CONTRACT.materialAccess}
        data-rbac-contract={DISABILITY_CERTIFICATION_AUDIT_PENDING_CONTRACT.rbac}
      />
    </>
  );
}
