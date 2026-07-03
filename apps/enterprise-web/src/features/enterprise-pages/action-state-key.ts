export function buildEnterpriseActionStateKey(recordId: string, actionKey: string): string {
  return `${recordId}:${actionKey}`;
}

export function isEnterpriseActionStateRunning(
  runningActionKey: string | undefined,
  recordId: string,
  actionKey?: string,
): boolean {
  if (!runningActionKey) {
    return false;
  }

  return actionKey
    ? runningActionKey === buildEnterpriseActionStateKey(recordId, actionKey)
    : runningActionKey.startsWith(`${recordId}:`);
}
