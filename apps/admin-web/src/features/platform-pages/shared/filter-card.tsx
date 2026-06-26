'use client';

import { Card, Form } from 'antd';
import type { ReactNode } from 'react';

export function FilterCard({ children }: { children: ReactNode }) {
  return (
    <Card className="admin-filter-card">
      <Form layout="inline" className="admin-filter-form">
        {children}
      </Form>
    </Card>
  );
}
