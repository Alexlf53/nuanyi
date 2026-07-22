'use client';

import { AuditOutlined } from '@ant-design/icons';
import { EnterprisePermissionCode, type EnterpriseSession } from '@nuanyi/shared-kernel';
import { Alert, Button, Col, Form, Modal, Row, Space, Spin } from 'antd';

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
import { useCompanyOnboardingFlow } from './company/use-company-onboarding-flow';

export function CompanyProfileBoard({ session }: { session: EnterpriseSession }) {
  const [form] = Form.useForm<CompanyOnboardingFormValues>();
  const canEdit = session.permissions.includes(EnterprisePermissionCode.CompanyEdit);
  const {
    auditFlags,
    displayValues,
    editableInitialValues,
    handleApprovedEdit: startApprovedEdit,
    handleLicenseRemove,
    handleLicenseUpload,
    handleLogoRemove,
    handleLogoUpload,
    handleReloadCurrentOnboarding,
    handleSubmit,
    handleSubmitFailed,
    isReadOnly: isProfileReadOnly,
    isSubmitSuccess,
    licenseUploaded,
    loadError,
    loading,
    logoUploaded,
    messageContextHolder,
    submitError,
    submitting,
    uiMode,
    visibleReview,
  } = useCompanyOnboardingFlow({ form, session });
  const isReadOnly = isProfileReadOnly || !canEdit;
  const shouldShowWizard = true;

  function handleApprovedEdit() {
    Modal.confirm({
      title: '编辑公司资料',
      content: '确认后可维护公司简称、行业、地址、联系人和 Logo 等资料；保存成功后页面会重新读取最新资料。',
      okText: '进入编辑',
      cancelText: '取消',
      onOk: startApprovedEdit,
    });
  }

  const submitLabel =
    uiMode === 'rejected'
      ? '重新提交审核'
      : uiMode === 'editing'
        ? '保存公司资料'
        : '提交审核';
  const submitErrorTitle = uiMode === 'editing' ? '保存公司资料失败' : '提交审核失败';

  return (
    <Space
      className="enterprise-page-stack enterprise-company-profile-page"
      orientation="vertical"
      size={16}
      style={{ width: '100%' }}
    >
      {messageContextHolder}
      {loading ? (
        <Spin tip="正在加载公司入驻资料..." />
      ) : null}
      {loadError ? (
        <Alert
          type="error"
          showIcon
          title="公司认证状态暂不可用"
          description={loadError}
          action={<Button size="small" onClick={handleReloadCurrentOnboarding}>重新加载</Button>}
        />
      ) : null}
      {submitError ? (
        <Alert
          type="error"
          showIcon
          title={submitErrorTitle}
          description={submitError}
        />
      ) : null}
      {!loading && !loadError && (shouldShowWizard || isSubmitSuccess) ? (
        <CompanyOnboardingSteps
          mode={uiMode}
          review={visibleReview}
          licenseUploaded={licenseUploaded}
          showStatusTag={!isSubmitSuccess}
          auditFlags={auditFlags}
          canEdit={canEdit}
          onApprovedEdit={handleApprovedEdit}
        />
      ) : null}
      {!loading && !loadError && isReadOnly ? <CompanyAuthResultAlert mode={uiMode} review={visibleReview} /> : null}

      {!loading && !loadError ? <Form
        className="enterprise-company-profile-form"
        form={form}
        layout="vertical"
        initialValues={displayValues}
        onFinish={canEdit && !isReadOnly ? handleSubmit : undefined}
        onFinishFailed={handleSubmitFailed}
      >
        {isReadOnly ? (
          <Space className="enterprise-readonly-sections" orientation="vertical" size={16}>
            <CompanyInfoCard
              values={displayValues}
              readOnly={isReadOnly}
              logoUploaded={logoUploaded}
              onLogoUpload={handleLogoUpload}
              onLogoRemove={handleLogoRemove}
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
                    onLogoUpload={handleLogoUpload}
                    onLogoRemove={handleLogoRemove}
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
      </Form> : null}
    </Space>
  );
}
