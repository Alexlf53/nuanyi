import { computed, type Ref } from 'vue';
import type { DisabilityCertificationPendingViewModel } from '@/types/models';

export function useDisabilityCertificationPreflight(view: Ref<DisabilityCertificationPendingViewModel>) {
  const materialPreview = computed(() => ({
    title: '已同步材料',
    description: view.value.materialHint,
    hint: '已同步材料。',
    materials: view.value.requiredMaterials,
  }));

  const unavailableNotice = computed(() => ({
    title: '当前认证资料暂不可提交',
    description: '请稍后再试。'
  }));

  const resubmitNotice = computed(() => view.value.resubmit?.available
    ? {
        title: '可重新提交',
        description: view.value.resubmit.message
      }
    : undefined);

  return {
    materialPreview,
    unavailableNotice,
    resubmitNotice,
  };
}
