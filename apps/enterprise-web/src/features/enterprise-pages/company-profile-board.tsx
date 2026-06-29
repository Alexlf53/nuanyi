'use client';

import { AuditOutlined } from '@ant-design/icons';
import { Alert, Button, Col, Form, Modal, Row, Space, Spin } from 'antd';

import { enterpriseAdminMockSession } from '../enterprise-session/enterprise-session';
import { AssetInfoCard } from './company/asset-info-card';
import { CompanyInfoCard } from './company/basic-info-card';
import type { CompanyOnboardingFormValues } from './company/company-onboarding-model';
import { ContactInfoCard } from './company/contact-info-card';
import { LicenseInfoCard, LicenseUploadGuide } from './company/license-upload-card';
import {
  CompanyAuthResultAlert,
  CompanyOnboardingSteps,
  SubmitSuccessResult,
} from './company/status-steps-card';
import { useCompanyOnboardingFlow } from './company/use-company-onboarding-mock-flow';

export function CompanyProfileBoard() {
  const [form] = Form.useForm<CompanyOnboardingFormValues>();
  // 企业认证联调页默认使用管理员 mock 会话；真实 session/RBAC 接入后由后端统一下发。
  const session = enterpriseAdminMockSession;
  const {
    displayValues,
    editableInitialValues,
    handleApprovedEdit: startApprovedEdit,
    handleConfirmSubmitSuccess,
    handleLicenseRemove,
    handleLicenseUpload,
    handleSubmit,
    handleSubmitFailed,
    isReadOnly,
    isSubmitSuccess,
    licenseUploaded,
    loadError,
    loading,
    logoUploaded,
    refreshingReview,
    setLogoUploaded,
    submitError,
    submitting,
    uiMode,
    visibleReview,
  } = useCompanyOnboardingFlow({ form, session });
  const shouldShowWizard = true;

  function handleApprovedEdit() {
    Modal.confirm({
      title: '编辑资料需要重新审核',
      content: '确认后将进入认证资料编辑视图；提交后进入审核中，审核中无法发布新职位。',
      okText: '进入编辑',
      cancelText: '取消',
      onOk: startApprovedEdit,
    });
  }

  const submitLabel =
    uiMode === 'rejected'
      ? '重新提交审核'
      : uiMode === 'editing'
        ? '保存并提交审核'
        : '提交审核';

  return (
    <Space
      className="enterprise-page-stack enterprise-company-profile-page"
      orientation="vertical"
      size={16}
      style={{ width: '100%' }}
    >
      {loading ? (
        <Spin tip="正在加载企业入驻资料..." />
      ) : null}
      {loadError ? (
        <Alert
          type="warning"
          showIcon
          title="企业入驻资料暂未加载"
          description="可以继续填写并提交资料；如果已提交过资料，请确认本地 API 服务和 NEXT_PUBLIC_NUANYI_API_BASE_URL 配置。"
        />
      ) : null}
      {submitError ? (
        <Alert
          type="error"
          showIcon
          title="提交审核失败"
          description={submitError}
        />
      ) : null}
      {shouldShowWizard || isSubmitSuccess ? (
        <CompanyOnboardingSteps
          mode={uiMode}
          review={visibleReview}
          licenseUploaded={licenseUploaded}
          showStatusTag={!isSubmitSuccess}
          onApprovedEdit={handleApprovedEdit}
        />
      ) : null}
      {isReadOnly ? <CompanyAuthResultAlert mode={uiMode} review={visibleReview} /> : null}
      {isSubmitSuccess ? (
        <SubmitSuccessResult confirming={refreshingReview} onConfirm={handleConfirmSubmitSuccess} />
      ) : null}

      {!isSubmitSuccess ? (
        <Form
          className="enterprise-company-profile-form"
          form={form}
          layout="vertical"
          initialValues={displayValues}
          onFinish={handleSubmit}
          onFinishFailed={handleSubmitFailed}
        >
          {isReadOnly ? (
            <Space className="enterprise-readonly-sections" orientation="vertical" size={16}>
              <CompanyInfoCard
                values={displayValues}
                readOnly={isReadOnly}
                logoUploaded={logoUploaded}
                onLogoUpload={() => setLogoUploaded(true)}
                onLogoRemove={() => setLogoUploaded(false)}
              />
              <ContactInfoCard values={displayValues} readOnly={isReadOnly} />
              <AssetInfoCard
                values={displayValues}
                licenseUploaded={licenseUploaded}
              />
            </Space>
          ) : (
            <>
              <Row gutter={[24, 24]} align="stretch" className="enterprise-license-upload-layout">
                <Col xs={24} xl={15}>
                  <Space className="enterprise-license-upload-step" orientation="vertical" size={16}>
                    <CompanyAuthResultAlert mode={uiMode} review={visibleReview} />
                    <LicenseInfoCard
                      licenseUploaded={licenseUploaded}
                      licenseName={editableInitialValues.licenseName}
                      onUpload={handleLicenseUpload}
                      onRemove={handleLicenseRemove}
                    />
                    <CompanyInfoCard
                      values={displayValues}
                      readOnly={false}
                      logoUploaded={logoUploaded}
                      onLogoUpload={() => setLogoUploaded(true)}
                      onLogoRemove={() => setLogoUploaded(false)}
                    />
                    <ContactInfoCard values={displayValues} readOnly={false} />
                  </Space>
                </Col>
                <Col xs={24} xl={9}>
                  <Space className="enterprise-upload-guide-stack" orientation="vertical" size={12}>
                    <LicenseUploadGuide />
                  </Space>
                </Col>
              </Row>
              <div className="enterprise-sticky-actions-spacer" aria-hidden="true" />
              <div className="enterprise-sticky-actions">
                <Button size="large" type="primary" htmlType="submit" loading={submitting} icon={<AuditOutlined />}>
                  {submitLabel}
                </Button>
              </div>
            </>
          )}
        </Form>
      ) : null}
    </Space>
  );
}
