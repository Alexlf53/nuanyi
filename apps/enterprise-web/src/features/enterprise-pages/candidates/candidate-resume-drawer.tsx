'use client';

import type { EnterpriseSession } from '@nuanyi/shared-kernel';
import { Button, Drawer, Typography } from 'antd';
import { useEffect, useMemo, useState } from 'react';

import { candidateDetailFieldConfigs, getReadableCandidateBoardError, renderCandidateDetailContent } from '../candidates-management-board.config';
import type { CandidateRecord } from './candidate-contract';
import { createEnterpriseCandidateSessionContext, getEnterpriseCandidate } from './candidate-management-adapter';

export function CandidateResumeDrawer({
  candidateId,
  onClose,
  session,
}: {
  candidateId?: string;
  onClose: () => void;
  session: EnterpriseSession;
}) {
  const sessionContext = useMemo(() => createEnterpriseCandidateSessionContext(session), [session]);
  const [detailCandidate, setDetailCandidate] = useState<CandidateRecord>();
  const [detailErrorMessage, setDetailErrorMessage] = useState<string>();
  const [detailLoading, setDetailLoading] = useState(false);
  const [reloadVersion, setReloadVersion] = useState(0);

  useEffect(() => {
    if (!candidateId) return;

    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      setDetailLoading(true);
      setDetailCandidate(undefined);
      setDetailErrorMessage(undefined);
      void getEnterpriseCandidate(candidateId, sessionContext)
        .then((candidate) => {
          if (active) setDetailCandidate(candidate);
        })
        .catch((error: unknown) => {
          if (active) setDetailErrorMessage(getReadableCandidateBoardError(error, '简历详情暂不可用，请稍后重试'));
        })
        .finally(() => {
          if (active) setDetailLoading(false);
        });
    });

    return () => {
      active = false;
    };
  }, [candidateId, reloadVersion, sessionContext]);

  return (
    <Drawer
      title={<Typography.Text strong>简历详情</Typography.Text>}
      open={Boolean(candidateId)}
      width={760}
      destroyOnHidden
      onClose={onClose}
      footer={<Button onClick={onClose}>返回</Button>}
    >
      {renderCandidateDetailContent({
        detailCandidate,
        detailErrorMessage,
        detailLoading,
        activeCandidateId: candidateId,
        fieldConfig: candidateDetailFieldConfigs.talentSearch,
        onReloadDetail: async () => setReloadVersion((current) => current + 1),
      })}
    </Drawer>
  );
}
