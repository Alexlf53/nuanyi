import { ref } from 'vue';

const LARGE_TEXT_STORAGE_KEY = 'nuanyi-large-text-enabled';

const largeTextEnabled = ref(false);
let initialized = false;

function readStoredLargeText() {
  try {
    return uni.getStorageSync(LARGE_TEXT_STORAGE_KEY) === true;
  } catch {
    return false;
  }
}

function persistLargeText(enabled: boolean) {
  try {
    uni.setStorageSync(LARGE_TEXT_STORAGE_KEY, enabled);
  } catch {
    // Storage failure should not block the in-session accessibility toggle.
  }
}

export function useLargeText() {
  if (!initialized) {
    largeTextEnabled.value = readStoredLargeText();
    initialized = true;
  }

  function setLargeTextEnabled(enabled: boolean) {
    largeTextEnabled.value = enabled;
    persistLargeText(enabled);
  }

  function toggleLargeText() {
    setLargeTextEnabled(!largeTextEnabled.value);
  }

  return {
    largeTextEnabled,
    setLargeTextEnabled,
    toggleLargeText
  };
}
