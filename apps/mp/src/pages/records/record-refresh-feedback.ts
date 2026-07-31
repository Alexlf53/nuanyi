import { ref } from 'vue';

export function createRecordRefreshFeedback() {
  const state = ref<'idle' | 'loading' | 'success'>('idle');

  return {
    state,
    start() {
      state.value = 'loading';
    },
    finish(source: 'api' | 'error') {
      state.value = source === 'api' ? 'success' : 'idle';
    },
    reset() {
      state.value = 'idle';
    }
  };
}
