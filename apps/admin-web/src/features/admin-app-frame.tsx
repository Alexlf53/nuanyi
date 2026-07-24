'use client';

import { usePathname } from 'next/navigation';
import type { PropsWithChildren } from 'react';
import { AdminShell } from './admin-shell';
import { AdminNetworkErrorToast } from './admin-network-error-toast';

export function AdminAppFrame({ children }: PropsWithChildren) {
  const pathname = usePathname();

  return pathname === '/login' ? children : <AdminShell><AdminNetworkErrorToast />{children}</AdminShell>;
}
