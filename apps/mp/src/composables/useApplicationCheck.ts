import { computed, ref } from 'vue';
import { createApplication, getApplicationCheckData, loadApplicationCheckData, precheckApplication } from '@/adapters/application-adapter';
import type { ApplicationCreateViewModel, ApplicationPrecheckViewModel } from '@/types/models';

export function useApplicationCheck() {
  const data = ref(getApplicationCheckData());
  const precheck = ref<ApplicationPrecheckViewModel>();
  const created = ref<ApplicationCreateViewModel>();
  const loading = ref(true);
  const submitting = ref(false);
  const jobId = ref('');
  const missingItems = computed(() => precheck.value?.resumeCompletion.missingItems ?? data.value.resumeMissingFields);
  const blockMessages = computed(() => precheck.value?.blockMessages ?? []);
  const resumeIncomplete = computed(() => precheck.value?.blockReasons.includes('resume_incomplete') ?? false);
  const certificationRequired = computed(() => (
    precheck.value?.blockReasons.includes('realname_required')
    || precheck.value?.blockReasons.includes('disability_certification_required')
  ) ?? false);
  const canApply = computed(() => Boolean(precheck.value?.canApply));
  const visibleBlockMessages = computed(() => {
    if (loading.value || canApply.value) {
      return [];
    }

    return blockMessages.value.length ? blockMessages.value : ['投递校验暂不可用'];
  });
  const certificationHint = computed(() => {
    if (!certificationRequired.value) {
      return '';
    }

    if (precheck.value?.blockReasons.includes('realname_required')) {
      return '请先补充实名信息和残疾人认证资料，再继续投递。';
    }

    return '请先补充残疾人认证资料，再继续投递。';
  });
  const primaryActionText = computed(() => {
    if (created.value) {
      return '查看投递详情';
    }

    if (resumeIncomplete.value) {
      return '去完善简历';
    }

    if (certificationRequired.value) {
      return '去认证';
    }

    if (precheck.value?.existingApplicationId) {
      return '查看已投递记录';
    }

    return submitting.value ? '投递中' : '确认投递';
  });
  const primaryActionDisabled = computed(() => (
    !created.value
    && !resumeIncomplete.value
    && !certificationRequired.value
    && !precheck.value?.existingApplicationId
    && (loading.value || submitting.value || !canApply.value)
  ));

  async function load(nextJobId: string) {
    jobId.value = nextJobId;
    loading.value = true;
    data.value = await loadApplicationCheckData(jobId.value);
    precheck.value = jobId.value ? await precheckApplication(jobId.value) : undefined;
    loading.value = false;
  }

  async function submit() {
    if (!jobId.value || submitting.value || !canApply.value) {
      return;
    }

    submitting.value = true;
    try {
      created.value = await createApplication(jobId.value);
    } finally {
      submitting.value = false;
    }

    return created.value;
  }

  return {
    data,
    precheck,
    created,
    loading,
    submitting,
    jobId,
    missingItems,
    resumeIncomplete,
    certificationRequired,
    canApply,
    visibleBlockMessages,
    certificationHint,
    primaryActionText,
    primaryActionDisabled,
    load,
    submit,
  };
}
