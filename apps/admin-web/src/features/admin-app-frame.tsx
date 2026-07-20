'use client';

import { usePathname } from 'next/navigation';
import type { PropsWithChildren } from 'react';
import { AdminShell } from './admin-shell';

export function AdminAppFrame({ children }: PropsWithChildren) {
  const pathname = usePathname();

  return pathname === '/login' ? children : <AdminShell>{children}</AdminShell>;
}
