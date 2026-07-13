'use client';

import { Button, Space } from 'antd';
import Link from 'next/link';

export function EnterpriseAccessRecoveryActions() {
  return (
    <Space>
      <Button type="primary"><Link href="/login">重新登录</Link></Button>
      <Button><Link href="/dashboard">返回工作台</Link></Button>
    </Space>
  );
}
