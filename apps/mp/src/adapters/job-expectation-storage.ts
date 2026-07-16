import { readMiniappSessionSubject } from './miniapp-session';
import type { StoredJobExpectation } from './job-expectation-mapper';
import { normalizeStoredExpectations } from './job-expectation-mapper';

export const JOB_EXPECTATION_STORAGE_KEY_PREFIX = 'ny-miniapp-job-expectations';
export const CURRENT_JOB_EXPECTATION_STORAGE_KEY_PREFIX = 'ny-miniapp-current-job-expectation-id';

export function getJobExpectationStorageKey() {
  const subject = readMiniappSessionSubject();
  return subject ? `${JOB_EXPECTATION_STORAGE_KEY_PREFIX}:${subject}` : undefined;
}

export function getCurrentExpectationStorageKey() {
  const subject = readMiniappSessionSubject();
  return subject ? `${CURRENT_JOB_EXPECTATION_STORAGE_KEY_PREFIX}:${subject}` : undefined;
}

export function readStoredExpectations() {
  const storageKey = getJobExpectationStorageKey();
  return storageKey ? normalizeStoredExpectations(uni.getStorageSync(storageKey)) : [];
}

export function writeStoredExpectations(value: StoredJobExpectation[]) {
  const storageKey = getJobExpectationStorageKey();
  if (!storageKey) {
    return;
  }

  uni.setStorageSync(storageKey, value);
}

export function readCurrentExpectationId() {
  const storageKey = getCurrentExpectationStorageKey();
  if (!storageKey) {
    return undefined;
  }

  const value = uni.getStorageSync(storageKey);
  return typeof value === 'string' ? value : undefined;
}

export function writeCurrentExpectationId(expectationId: string | undefined) {
  const storageKey = getCurrentExpectationStorageKey();
  if (!storageKey) {
    return;
  }

  if (expectationId) {
    uni.setStorageSync(storageKey, expectationId);
    return;
  }

  uni.removeStorageSync(storageKey);
}
