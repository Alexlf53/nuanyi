import { useCallback, useEffect, useMemo, useState } from 'react';

import { CompanyAuthStatus, type EnterpriseSession } from '@nuanyi/shared-kernel';
import type { FormInstance, FormProps } from 'antd';
import { message } from 'antd';

import {
  defaultCompanyOnboardingAuditFlags,
  getCompanyOnboardingReviewStatusForDisplay,
  getCompanyOnboardingSubmitErrorMessage,
} from './company-onboarding-audit-flags';
import { initialCompanyOnboardingState } from './company-onboarding-adapter';
import {
  createCompanyOnboardingSessionContext,
  getCurrentCompanyOnboarding,
  submitCompanyOnboarding,
  toCompanyOnboardingApiSubmitInput,
} from './company-onboarding-api-adapter';
import {
  getEditableInitialValues,
  getVisibleReview,
} from './company-onboarding-helpers';
import type {
  CompanyOnboardingFormValues,
  CompanyOnboardingState,
  CompanyOnboardingUiMode,
} from './company-onboarding-model';
import { getCompanyFilePendingMessage } from './company-file-client';

export function useCompanyOnboardingFlow({
  form,
  session,
}: {
  form: FormInstance<CompanyOnboardingFormValues>;
  session: EnterpriseSession;
}) {
  const sessionContext = useMemo(() => createCompanyOnboardingSessionContext(session), [session]);
  const [onboardingState, setOnboardingState] = useState<CompanyOnboardingState>(initialCompanyOnboardingState);
  const [uiMode, setUiMode] = useState<CompanyOnboardingUiMode>('not_submitted');
  const [licenseUploaded, setLicenseUploaded] = useState(false);
  const [logoUploaded, setLogoUploaded] = useState(initialCompanyOnboardingState.formValues.logoUploaded);
  const [submitting, setSubmitting] = useState(false);
  const [refreshingReview, setRefreshingReview] = useState(false);
  const [submitError, setSubmitError] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string>();
  const [reloadTick, setReloadTick] = useState(0);
  const [messageApi, messageContextHolder] = message.useMessage();

  const auditFlags = onboardingState.auditFlags ?? defaultCompanyOnboardingAuditFlags;
  const visibleReview = getVisibleReview(uiMode, onboardingState.review, auditFlags);
  const isReadOnly = uiMode === 'reviewing' || uiMode === 'approved';
  const isSubmitSuccess = uiMode === 'success';
  const editableInitialValues = getEditableInitialValues(
    onboardingState.formValues,
    licenseUploaded,
    logoUploaded,
  );
  const displayValues = isReadOnly ? onboardingState.formValues : editableInitialValues;

  const resetToNotSubmitted = useCallback(() => {
    setOnboardingState(initialCompanyOnboardingState);
    setUiMode('not_submitted');
    setLicenseUploaded(false);
    setLogoUploaded(false);
  }, []);

  const applyLoadedState = useCallback((nextState: CompanyOnboardingState) => {
    setOnboardingState(nextState);
    setLicenseUploaded(nextState.formValues.licenseUploaded);
    setLogoUploaded(nextState.formValues.logoUploaded);
    setUiMode(resolveUiModeFromStatus(getCompanyOnboardingReviewStatusForDisplay(nextState.review, nextState.auditFlags).status));
    form.setFieldsValue(getEditableInitialValues(
      nextState.formValues,
      nextState.formValues.licenseUploaded,
      nextState.formValues.logoUploaded,
    ));
  }, [form]);

  useEffect(() => {
    let ignore = false;

    async function run() {
      try {
        const nextState = await getCurrentCompanyOnboarding(sessionContext);
        if (ignore) {
          return;
        }
        if (nextState) {
          applyLoadedState(nextState);
          return;
        }
        resetToNotSubmitted();
      } catch {
        if (ignore) {
          return;
        }
        resetToNotSubmitted();
        setLoadError(toSafeCompanyOnboardingLoadError());
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void run();

    return () => {
      ignore = true;
    };
  }, [applyLoadedState, reloadTick, resetToNotSubmitted, sessionContext]);

  async function handleSubmit(values: CompanyOnboardingFormValues) {
    setSubmitting(true);
    setSubmitError(undefined);
    try {
      const submitValues = {
        ...values,
        licenseUploaded,
        licenseName: licenseUploaded ? '营业执照-暖益科技有限公司.pdf' : undefined,
        logoUploaded,
        logoFileName: logoUploaded ? '企业logo-暖益科技.png' : undefined,
      };
      const nextState = await submitCompanyOnboarding(toCompanyOnboardingApiSubmitInput(submitValues, sessionContext), sessionContext);
      setOnboardingState(nextState);
      setUiMode('success');
    } catch (error) {
      setSubmitError(getCompanyOnboardingSubmitErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  const handleSubmitFailed: NonNullable<FormProps<CompanyOnboardingFormValues>['onFinishFailed']> = ({ errorFields }) => {
    setSubmitError('请先补全页面标红字段，再提交企业入驻审核。');
    const firstErrorField = errorFields[0]?.name;
    if (firstErrorField) {
      form.scrollToField(firstErrorField, { block: 'center' });
    }
  };

  function handleApprovedEdit() {
    // Editing an approved profile should create a backend review record once the connected workflow is active.
    setUiMode('editing');
    setLicenseUploaded(onboardingState.formValues.licenseUploaded);
    setLogoUploaded(onboardingState.formValues.logoUploaded);
    form.setFieldsValue(getEditableInitialValues(
      onboardingState.formValues,
      onboardingState.formValues.licenseUploaded,
      onboardingState.formValues.logoUploaded,
    ));
  }

  async function handleConfirmSubmitSuccess() {
    setRefreshingReview(true);
    setSubmitError(undefined);
    try {
      const nextState = await getCurrentCompanyOnboarding(sessionContext);
      if (nextState) {
        applyLoadedState(nextState);
        return;
      }
      setUiMode('reviewing');
    } catch (error) {
      setSubmitError(getCompanyOnboardingSubmitErrorMessage(error));
    } finally {
      setRefreshingReview(false);
    }
  }

  async function handleReloadCurrentOnboarding() {
    setLoading(true);
    setLoadError(undefined);
    setReloadTick((value) => value + 1);
  }

  function handleLicenseUpload(fileName?: string) {
    setLicenseUploaded(true);
    setSubmitError(undefined);
    clearRejectedLicenseFields();
    messageApi.info(getCompanyFilePendingMessage());
    form.setFieldsValue({
      ...getEditableInitialValues(form.getFieldsValue(true), true, logoUploaded),
      licenseName: fileName ?? '营业执照-待文件 API 接入',
    });
  }

  function handleLicenseRemove() {
    setLicenseUploaded(false);
    setSubmitError(undefined);
    clearRejectedLicenseFields();
    form.setFieldsValue(getEditableInitialValues(form.getFieldsValue(true), false, logoUploaded));
  }

  function clearRejectedLicenseFields() {
    form.setFields([
      { name: 'companyName', errors: [] },
      { name: 'creditCode', errors: [] },
      { name: 'registeredRegion', errors: [] },
      { name: 'address', errors: [] },
    ]);
  }

  function handleLogoUpload(fileName?: string) {
    setLogoUploaded(true);
    setSubmitError(undefined);
    messageApi.info(getCompanyFilePendingMessage());
    form.setFieldsValue({
      ...form.getFieldsValue(true),
      logoUploaded: true,
      logoFileName: fileName ?? '企业logo-待文件 API 接入',
    });
  }

  return {
    displayValues,
    editableInitialValues,
    handleApprovedEdit,
    handleConfirmSubmitSuccess,
    handleLicenseRemove,
    handleLicenseUpload,
    handleLogoUpload,
    handleReloadCurrentOnboarding,
    handleSubmit,
    handleSubmitFailed,
    isReadOnly,
    isSubmitSuccess,
    licenseUploaded,
    loadError,
    loading,
    logoUploaded,
    messageContextHolder,
    refreshingReview,
    setLogoUploaded,
    submitError,
    submitting,
    uiMode,
    auditFlags,
    visibleReview,
  };
}

function resolveUiModeFromStatus(status: CompanyAuthStatus): CompanyOnboardingUiMode {
  if (status === CompanyAuthStatus.Approved) {
    return 'approved';
  }

  if (status === CompanyAuthStatus.Rejected) {
    return 'rejected';
  }

  return 'reviewing';
}

function toSafeCompanyOnboardingLoadError(): string {
  return '当前未能确认企业认证状态，页面已按待提交资料展示，请稍后刷新重试。';
}
