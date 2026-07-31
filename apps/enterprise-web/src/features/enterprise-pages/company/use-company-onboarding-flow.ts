import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  CompanyAuthStatus,
  enterpriseCompanyCertificationFileUploadMeta,
  type EnterpriseCompanyCertificationFileUploadMetaDto,
  type EnterpriseSession,
} from '@nuanyi/shared-kernel';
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
  getCurrentCompanyProfile,
  saveCompanyProfile,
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
  CompanyOnboardingUploadRef,
} from './company-onboarding-model';
import {
  recognizedLicenseFields,
} from './company-onboarding-constants';
import {
  prepareCompanyLicenseUpload,
  prepareCompanyLogoUpload,
  uploadPreparedCompanyFile,
} from './company-file-client';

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
  const [submitError, setSubmitError] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string>();
  const [reloadTick, setReloadTick] = useState(0);
  const [messageApi, messageContextHolder] = message.useMessage();
  const localPreviewUrlsRef = useRef<{ license?: string; logo?: string }>({});
  const [licensePreviewUrl, setLicensePreviewUrl] = useState<string>();
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string>();

  const clearLocalPreview = useCallback((kind: 'license' | 'logo') => {
    const url = localPreviewUrlsRef.current[kind];
    if (url) {
      URL.revokeObjectURL(url);
      delete localPreviewUrlsRef.current[kind];
    }
    if (kind === 'license') setLicensePreviewUrl(undefined);
    else setLogoPreviewUrl(undefined);
  }, []);

  const setLocalPreview = useCallback((kind: 'license' | 'logo', file: File) => {
    clearLocalPreview(kind);
    const url = URL.createObjectURL(file);
    localPreviewUrlsRef.current[kind] = url;
    if (kind === 'license') setLicensePreviewUrl(url);
    else setLogoPreviewUrl(url);
  }, [clearLocalPreview]);

  useEffect(() => () => {
    const { license, logo } = localPreviewUrlsRef.current;
    if (license) URL.revokeObjectURL(license);
    if (logo) URL.revokeObjectURL(logo);
  }, []);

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
    clearLocalPreview('license');
    clearLocalPreview('logo');
    setOnboardingState(initialCompanyOnboardingState);
    setUiMode('not_submitted');
    setLicenseUploaded(false);
    setLogoUploaded(false);
  }, [clearLocalPreview]);

  const applyLoadedState = useCallback((nextState: CompanyOnboardingState) => {
    clearLocalPreview('license');
    clearLocalPreview('logo');
    setOnboardingState(nextState);
    setLicenseUploaded(nextState.formValues.licenseUploaded);
    setLogoUploaded(nextState.formValues.logoUploaded);
    setUiMode(nextState.hasOnboardingSubmission
      ? resolveUiModeFromStatus(getCompanyOnboardingReviewStatusForDisplay(nextState.review, nextState.auditFlags).status)
      : 'not_submitted');
    form.setFieldsValue(getEditableInitialValues(
      nextState.formValues,
      nextState.formValues.licenseUploaded,
      nextState.formValues.logoUploaded,
    ));
  }, [clearLocalPreview, form]);

  useEffect(() => {
    let ignore = false;

    async function run() {
      try {
        const nextState = await getCurrentCompanyProfile(sessionContext);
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
      if (!licenseUploaded) {
        throw new Error('请上传营业执照');
      }
      const currentValues = form.getFieldsValue(true);
      const submitValues = {
        ...values,
        licenseUploaded,
        licenseName: currentValues.licenseName,
        licenseFileRef: currentValues.licenseFileRef,
        logoUploaded,
        logoFileName: currentValues.logoFileName,
        logoFileRef: currentValues.logoFileRef,
      };
      await saveCompanyProfile(
        toCompanyOnboardingApiSubmitInput(submitValues, sessionContext, onboardingState.formValues),
        sessionContext,
      );
      const refreshedState = await getCurrentCompanyProfile(sessionContext);
      if (!refreshedState) {
        throw new Error('保存成功后暂未读回公司资料，请稍后刷新重试');
      }
      applyLoadedState(refreshedState);
      messageApi.success(uiMode === 'editing' ? '公司资料已保存并更新到当前页面。' : '提交审核成功');
    } catch (error) {
      setSubmitError(getCompanyOnboardingSubmitErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  const handleSubmitFailed: NonNullable<FormProps<CompanyOnboardingFormValues>['onFinishFailed']> = ({ errorFields }) => {
    setSubmitError(
      uiMode === 'editing'
        ? '请先补全页面标红字段，再保存公司资料。'
        : '请先补全页面标红字段，再提交公司认证资料。',
    );
    const firstErrorField = errorFields[0]?.name;
    if (firstErrorField) {
      form.scrollToField(firstErrorField, { block: 'center' });
    }
  };

  function handleApprovedEdit() {
    setUiMode('editing');
    setLicenseUploaded(onboardingState.formValues.licenseUploaded);
    setLogoUploaded(onboardingState.formValues.logoUploaded);
    form.setFieldsValue(getEditableInitialValues(
      onboardingState.formValues,
      onboardingState.formValues.licenseUploaded,
      onboardingState.formValues.logoUploaded,
    ));
  }

  async function handleReloadCurrentOnboarding() {
    setLoading(true);
    setLoadError(undefined);
    setReloadTick((value) => value + 1);
  }

  async function handleLicenseUpload(file?: File) {
    if (!file) {
      return;
    }

    setSubmitError(undefined);
    clearRejectedLicenseFields();
    try {
      validateCompanyImageFile(file, '营业执照', enterpriseCompanyCertificationFileUploadMeta);
      const prepared = await prepareCompanyLicenseUpload({
        fileName: file.name,
        mimeType: file.type || undefined,
        fileSize: file.size || undefined,
      }, sessionContext);
      validateCompanyImageFile(file, '营业执照', prepared);
      await uploadPreparedCompanyFile(prepared, file);
      setLicenseUploaded(true);
      setLocalPreview('license', file);
      form.setFieldsValue({
        ...getEditableInitialValues(form.getFieldsValue(true), true, logoUploaded),
        companyName: recognizedLicenseFields.companyName,
        creditCode: recognizedLicenseFields.creditCode,
        registeredAddress: recognizedLicenseFields.address,
        licenseName: prepared.fileName,
        licenseFileRef: prepared,
      });
      messageApi.success('上传成功');
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : '营业执照文件准备失败，请稍后重试');
    }
  }

  function handleLicenseRemove() {
    clearLocalPreview('license');
    setLicenseUploaded(false);
    setSubmitError(undefined);
    clearRejectedLicenseFields();
    form.setFieldsValue({
      ...getEditableInitialValues(form.getFieldsValue(true), false, logoUploaded),
      licenseName: undefined,
      licenseFileRef: undefined,
    });
  }

  function clearRejectedLicenseFields() {
    form.setFields([
      { name: 'companyName', errors: [] },
      { name: 'creditCode', errors: [] },
      { name: 'registeredRegion', errors: [] },
      { name: 'address', errors: [] },
    ]);
  }

  async function handleLogoUpload(file?: File) {
    if (!file) {
      return;
    }

    setSubmitError(undefined);
    try {
      validateCompanyImageFile(file, '公司 Logo', enterpriseCompanyCertificationFileUploadMeta);
      const prepared = await prepareCompanyLogoUpload({
        fileName: file.name,
        mimeType: file.type || undefined,
        fileSize: file.size || undefined,
      }, sessionContext);
      validateCompanyImageFile(file, '公司 Logo', prepared);
      await uploadPreparedCompanyFile(prepared, file);
      setLogoUploaded(true);
      setLocalPreview('logo', file);
      form.setFieldsValue({
        ...form.getFieldsValue(true),
        logoUploaded: true,
        logoFileName: prepared.fileName,
        logoFileRef: prepared,
      });
      messageApi.success('上传成功');
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : '公司 Logo 文件准备失败，请稍后重试');
    }
  }

  function handleLogoRemove() {
    clearLocalPreview('logo');
    setLogoUploaded(false);
    setSubmitError(undefined);
    form.setFieldsValue({
      ...form.getFieldsValue(true),
      logoUploaded: false,
      logoFileName: undefined,
      logoFileRef: undefined,
    });
  }

  return {
    displayValues,
    editableInitialValues,
    handleApprovedEdit,
    handleLicenseRemove,
    handleLicenseUpload,
    handleLogoUpload,
    handleLogoRemove,
    handleReloadCurrentOnboarding,
    handleSubmit,
    handleSubmitFailed,
    isReadOnly,
    isSubmitSuccess,
    licenseUploaded,
    licensePreviewUrl,
    loadError,
    loading,
    logoUploaded,
    logoPreviewUrl,
    messageContextHolder,
    submitError,
    submitting,
    uiMode,
    auditFlags,
    visibleReview,
  };
}

function validateCompanyImageFile(
  file: File,
  label: string,
  constraints: EnterpriseCompanyCertificationFileUploadMetaDto | Pick<CompanyOnboardingUploadRef, 'allowedMimeTypes' | 'maxFileSizeBytes'>,
) {
  if (!constraints.allowedMimeTypes.includes(file.type)) {
    throw new Error(`${label}仅支持 JPG、PNG、WEBP 格式`);
  }
  if (file.size > constraints.maxFileSizeBytes) {
    throw new Error(`${label}不能超过 ${constraints.maxFileSizeBytes / 1024 / 1024}MB`);
  }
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
  return '当前未能确认公司认证状态，页面已按待提交资料展示，请稍后刷新重试。';
}
