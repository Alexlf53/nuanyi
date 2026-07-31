'use client';

import { useEffect, useState } from 'react';
import { fetchAdminAccounts, getAdminAccountErrorMessage } from '../settings/admin-account-client';

export type AdminAssigneeOption = {
  label: string;
  value: string;
};

export function useAdminAssigneeOptions(open: boolean) {
  const [options, setOptions] = useState<AdminAssigneeOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    let active = true;
    setLoading(true);
    setErrorMessage(null);
    void fetchAdminAccounts({ page: 1, pageSize: 100 })
      .then(({ items }) => {
        if (!active) return;
        setOptions(items
          .filter((account) => account.status === 'active')
          .map((account) => ({ label: account.name, value: account.accountId })));
      })
      .catch((error) => {
        if (!active) return;
        setErrorMessage(getAdminAccountErrorMessage(error, 'list'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [open]);

  return { options, loading, errorMessage };
}
