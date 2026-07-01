'use client';

import { ArrowLeftOutlined } from '@ant-design/icons';
import { Button, Card, Empty, Form, Input, Modal, Popconfirm, Space, Spin, Tag, Typography, message } from 'antd';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { AdminPageShell } from '../shared/admin-page-shell';
import {
  canApproveCompany,
  canRejectCompany,
  getCompanyOnboardingDetailSections,
  getCompanyOnboardingStatusColor,
  getCompanyOnboardingStatusLabel,
} from './audit.model';
import type { CompanyOnboardingDetailField, CompanyOnboardingReviewRow } from './audit.model';
import { CompanyOnboardingApiError, companyOnboardingApi } from './company-onboarding-api';

const { Link: TextLink, Text } = Typography;

type RejectFormValues = {
  reason: string;
};

function renderDetailValue(
  company: CompanyOnboardingReviewRow,
  field: CompanyOnboardingDetailField,
) {
  const value = company[field.key];

  if (field.type === 'optional' && !value) {
    return '无';
  }

  if (field.type === 'tags' && Array.isArray(value)) {
    return (
      <Space size={[6, 6]} wrap>
        {value.map((tag) => (
          <Tag key={tag}>{tag}</Tag>
        ))}
      </Space>
    );
  }

  if (field.type === 'logo') {
    return (
      <Space orientation="vertical" size={2}>
        <Text strong>{String(value)}</Text>
        {company.logoUrl ? (
          <TextLink href={company.logoUrl} target="_blank">
            查看企业 Logo 文件
          </TextLink>
        ) : null}
      </Space>
    );
  }

  if (field.type === 'file') {
    return (
      <Space orientation="vertical" size={2}>
        <Text strong>{String(value)}</Text>
        {company.businessLicenseFileUrl ? (
          <TextLink href={company.businessLicenseFileUrl} target="_blank">
            查看营业执照文件
          </TextLink>
        ) : null}
      </Space>
    );
  }

  if (field.type === 'status') {
    return (
      <Tag color={getCompanyOnboardingStatusColor(company.status)}>
        {getCompanyOnboardingStatusLabel(company.status)}
      </Tag>
    );
  }

  return String(value ?? '无');
}

function renderDetailStatus(company: CompanyOnboardingReviewRow) {
  return (
    <span className="admin-status-text">
      <span
        className={`admin-status-dot admin-status-dot-${getCompanyOnboardingStatusColor(company.status)}`}
      />
      <Text strong>{getCompanyOnboardingStatusLabel(company.status)}</Text>
    </span>
  );
}

function getDetailFieldSpan(field: CompanyOnboardingDetailField) {
  if (field.type === 'logo' || field.type === 'file' || field.type === 'optional') {
    return 2;
  }

  return field.span ?? 1;
}

function getDetailErrorMessage(error: unknown) {
  if (error instanceof CompanyOnboardingApiError) {
    if (error.status === 404) {
      return '任务不存在';
    }
    return '详情加载失败';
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
    return '操作失败';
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
      setErrorMessage(getDetailErrorMessage(error));
      messageApi.error('加载失败');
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
      .catch(() => {
        // 表单校验错误由 AntD 展示。
      });
  };

  return (
    <AdminPageShell>
      {contextHolder}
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
          <div className="admin-detail-sections">
            {getCompanyOnboardingDetailSections(company).map((section) => (
              <Card key={section.title} title={section.title}>
                <div className="admin-detail-field-grid">
                  {section.fields.map((field) => (
                    <div
                      className={getDetailFieldSpan(field) === 2 ? 'admin-detail-field admin-detail-field-wide' : 'admin-detail-field'}
                      key={field.key}
                    >
                      <Text type="secondary" className="admin-detail-field-label">
                        {field.label}
                      </Text>
                      <div className="admin-detail-field-value">
                        {renderDetailValue(company, field)}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        ) : null}
      </div>

      {company ? (
        <div className="admin-detail-sticky-actions">
          <Space size={12}>
            <Popconfirm
              title="确认通过企业入驻审核？"
              okText="通过"
              cancelText="取消"
              onConfirm={handleApprove}
            >
              <Button
                type="primary"
                loading={isSubmitting}
                disabled={!canApproveCompany(company.status)}
              >
                通过
              </Button>
            </Popconfirm>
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
        title="驳回企业入驻审核"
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
              placeholder="请说明企业资料需要补充或修正的原因，100 字以内"
            />
          </Form.Item>
        </Form>
      </Modal>
    </AdminPageShell>
  );
}
