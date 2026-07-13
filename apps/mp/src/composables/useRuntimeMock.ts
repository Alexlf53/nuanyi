import { computed, ref, type ComputedRef, type Ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import type { ListRuntimeCopy, ListRuntimeState, RuntimeStateCopy } from '@/types/models';

interface RuntimeDebugEnvironment {
  DEV: boolean;
  VITE_MP_RUNTIME_DEBUG?: string;
}

const runtimeEnvironment = import.meta.env as RuntimeDebugEnvironment;
const runtimeDebugEnabled = runtimeEnvironment.DEV && runtimeEnvironment.VITE_MP_RUNTIME_DEBUG === 'true';

interface UseRuntimeMockOptions {
  getEmpty?: () => boolean;
}

export interface RuntimeMockController {
  runtimeState: Ref<ListRuntimeState>;
  runtimeMockVisible: Ref<boolean>;
  runtimeCopy: ComputedRef<RuntimeStateCopy | undefined>;
  setRuntimeState: (state: ListRuntimeState) => void;
  showLoading: () => void;
}

export function useRuntimeMock(runtimeCopySource: ListRuntimeCopy, options: UseRuntimeMockOptions = {}): RuntimeMockController {
  const runtimeState = ref<ListRuntimeState>('ready');
  const runtimeMockVisible = ref(false);
  const runtimeCopy = computed(() => {
    if (runtimeState.value !== 'ready') {
      return runtimeCopySource[runtimeState.value];
    }

    if (options.getEmpty?.()) {
      return runtimeCopySource.empty;
    }

    return undefined;
  });

  onLoad((query) => {
    runtimeMockVisible.value = runtimeDebugEnabled && query?.runtimeMock === '1';
  });

  function setRuntimeState(state: ListRuntimeState) {
    runtimeState.value = state;
  }

  function showLoading() {
    runtimeState.value = 'loading';
  }

  return {
    runtimeState,
    runtimeMockVisible,
    runtimeCopy,
    setRuntimeState,
    showLoading
  };
}
