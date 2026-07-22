'use client';

import { ArrowLeftOutlined } from '@ant-design/icons';
import { Button, Card, Empty, Form, Input, Modal, Space, Spin, Typography, message } from 'antd';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { AdminPageShell } from '../shared/admin-page-shell';
import { AdminStatusBadge } from '../shared/admin-status-badge';
import {
  ReviewDetailSections,
  ReviewDetailTags,
  renderReviewDetailEmpty,
  type ReviewDetailSection,
} from '../shared/review-detail-display';
import { AdminSafeMaterialPreview } from '../shared/admin-safe-material-preview';
import {
  canApproveCompany,
  canRejectCompany,
  getCompanyOnboardingDetailSections,
  getCompanyOnboardingStatusMeta,
} from './audit.model';
import type { CompanyOnboardingDetailField, CompanyOnboardingReviewRow } from './audit.model';
import {
  CompanyOnboardingApiError,
  companyOnboardingApi,
  getSafeCompanyOnboardingAuditErrorMessage,
} from './company-onboarding-api';

const { Text } = Typography;

type RejectFormValues = {
  reason: string;
};

function renderCompanyDetailValue(
  company: CompanyOnboardingReviewRow,
  field: CompanyOnboardingDetailField,
) {
  const value = company[field.key];

  if (field.type === 'optional' && !value) {
    return '无';
  }

  if (field.type === 'tags' && Array.isArray(value)) {
    return <ReviewDetailTags tags={value} />;
  }

  if (field.type === 'logo') {
    return (
      <AdminSafeMaterialPreview
        material={{
          materialId: company.logoMaterialId,
          fileName: String(value),
          accessStatus: company.logoMaterialId ? 'available' : 'pending_api',
        }}
      />
    );
  }

  if (field.type === 'file') {
    return (
      <AdminSafeMaterialPreview
        material={{
          materialId: company.businessLicenseMaterialId,
          fileName: String(value),
          accessStatus: company.businessLicenseMaterialId ? 'available' : 'pending_api',
        }}
      />
    );
  }

  if (field.type === 'status') {
    return <AdminStatusBadge {...getCompanyOnboardingStatusMeta(company.status)} variant="tag" />;
  }

  return renderReviewDetailEmpty(value, '无');
}

function renderDetailStatus(company: CompanyOnboardingReviewRow) {
  return <AdminStatusBadge {...getCompanyOnboardingStatusMeta(company.status)} strong />;
}

function getDetailFieldSpan(field: CompanyOnboardingDetailField) {
  if (field.type === 'logo' || field.type === 'file' || field.type === 'optional') {
    return 2;
  }

  return field.span ?? 1;
}

function buildCompanyReviewDetailSections(company: CompanyOnboardingReviewRow): ReviewDetailSection[] {
  return getCompanyOnboardingDetailSections(company).map((section) => ({
    title: section.title,
    fields: section.fields.map((field) => ({
      key: String(field.key),
      label: field.label,
      span: getDetailFieldSpan(field) === 2 ? 2 : 1,
      value: renderCompanyDetailValue(company, field),
    })),
  }));
}

function getDetailErrorMessage(error: unknown) {
  if (error instanceof CompanyOnboardingApiError) {
    if (error.status === 404) {
      return '任务不存在';
    }
    return getSafeCompanyOnboardingAuditErrorMessage(error, '详情加载失败');
  }

  return '详情加载失败';
}

function getReviewErrorMessage(error: unknown) {
  if (error instanceof CompanyOnboardingApiError) {
    if (error.status === 400) {
      return '操作失败';
    }
    if (error.status === 404) {
      return '任务不存在';
    }
    if (error.status === 409) {
      return '状态已变化';
    }
    return getSafeCompanyOnboardingAuditErrorMessage(error, '操作失败');
  }

  return '操作失败';
}

function isReviewConflict(error: unknown) {
  return error instanceof CompanyOnboardingApiError && error.status === 409;
}

export function CompanyDetailPage() {
  const params = useParams<{ auditTaskId: string }>();
  const router = useRouter();
  const auditTaskId = decodeURIComponent(params.auditTaskId);
  const [modalApi, modalContextHolder] = Modal.useModal();
  const [company, setCompany] = useState<CompanyOnboardingReviewRow | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const [rejectForm] = Form.useForm<RejectFormValues>();
  const [messageApi, contextHolder] = message.useMessage();

  const loadDetail = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const detail = await companyOnboardingApi.detail(auditTaskId);
      setCompany(detail);
    } catch (error) {
      setCompany(null);
      const nextErrorMessage = getDetailErrorMessage(error);
      setErrorMessage(nextErrorMessage);
      messageApi.error(nextErrorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [auditTaskId, messageApi]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadDetail();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadDetail]);

  const handleApprove = async () => {
    if (!company) {
      return;
    }

    setIsSubmitting(true);
    try {
      await companyOnboardingApi.approve({ reviewId: company.key });
      messageApi.success(`${company.companyShortName} 已通过`);
      router.push('/audit/company-onboarding');
    } catch (error) {
      messageApi.error(getReviewErrorMessage(error));
      if (isReviewConflict(error)) {
        router.push('/audit/company-onboarding');
        return;
      }
      await loadDetail();
    } finally {
      setIsSubmitting(false);
    }
  };

  const openApproveConfirm = () => {
    if (!company) {
      return;
    }

    modalApi.confirm({
      title: '确认通过公司入驻审核？',
      content: `通过后，公司「${company.companyShortName}」将进入后续入驻流程。`,
      okText: '通过',
      cancelText: '取消',
      centered: true,
      okButtonProps: {
        loading: isSubmitting,
      },
      onOk: handleApprove,
    });
  };

  const handleReject = () => {
    rejectForm
      .validateFields()
      .then(async (values) => {
        if (!company) {
          return;
        }

        setIsSubmitting(true);
        try {
          await companyOnboardingApi.reject({ reviewId: company.key, reason: values.reason });
          messageApi.warning(`${company.companyShortName} 已驳回`);
          setIsRejectOpen(false);
          rejectForm.resetFields();
          router.push('/audit/company-onboarding');
        } catch (error) {
          messageApi.error(getReviewErrorMessage(error));
          if (isReviewConflict(error)) {
            router.push('/audit/company-onboarding');
            return;
          }
          await loadDetail();
        } finally {
          setIsSubmitting(false);
        }
      })
      .catch(() => undefined);
  };

  return (
    <AdminPageShell>
      {contextHolder}
      {modalContextHolder}
      <div className="admin-detail-page">
        <div className="admin-detail-page-header">
          <Link href="/audit/company-onboarding">
            <Button icon={<ArrowLeftOutlined />}>返回列表</Button>
          </Link>
          {company ? renderDetailStatus(company) : null}
        </div>

        {isLoading ? (
          <Card>
            <div className="admin-drawer-loading">
              <Spin />
            </div>
          </Card>
        ) : errorMessage ? (
          <Card>
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <Space direction="vertical" size={8}>
                  <Text type="secondary">{errorMessage}</Text>
                  <Button onClick={loadDetail}>重新拉取</Button>
                </Space>
              }
            />
          </Card>
        ) : company ? (
          <ReviewDetailSections sections={buildCompanyReviewDetailSections(company)} />
        ) : null}
      </div>

      {company ? (
        <div className="admin-detail-sticky-actions">
          <Space size={12}>
            <Button
              type="primary"
              loading={isSubmitting}
              disabled={!canApproveCompany(company.status)}
              onClick={openApproveConfirm}
            >
              通过
            </Button>
            <Button
              danger
              disabled={!canRejectCompany(company.status)}
              onClick={() => {
                rejectForm.resetFields();
                setIsRejectOpen(true);
              }}
            >
              驳回
            </Button>
          </Space>
        </div>
      ) : null}

      <Modal
        title="驳回公司入驻审核"
        open={isRejectOpen}
        okText="提交驳回"
        cancelText="取消"
        confirmLoading={isSubmitting}
        onCancel={() => setIsRejectOpen(false)}
        onOk={handleReject}
      >
        <Form form={rejectForm} layout="vertical" className="admin-reject-form">
          <Form.Item
            label="驳回原因"
            name="reason"
            rules={[
              { required: true, message: '请填写驳回原因' },
              { max: 100, message: '驳回原因不能超过 100 字' },
            ]}
          >
            <Input.TextArea
              rows={4}
              maxLength={100}
              showCount
              placeholder="请说明公司资料需要补充或修正的原因，100 字以内"
            />
          </Form.Item>
        </Form>
      </Modal>
    </AdminPageShell>
  );
}
