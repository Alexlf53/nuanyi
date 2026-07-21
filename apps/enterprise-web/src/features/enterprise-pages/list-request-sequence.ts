import { useCallback, useRef } from 'react';

export function useEnterpriseListRequestSequence() {
  const requestIdRef = useRef(0);
  const beginRequest = useCallback(() => ++requestIdRef.current, []);
  const invalidate = useCallback(() => ++requestIdRef.current, []);
  const isLatestRequest = useCallback((requestId: number) => requestId === requestIdRef.current, []);
  return { beginRequest, invalidate, isLatestRequest };
}
