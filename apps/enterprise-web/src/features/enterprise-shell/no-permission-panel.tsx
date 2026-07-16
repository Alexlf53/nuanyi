'use client';

import { Result } from 'antd';
import { EnterpriseAccessRecoveryActions } from './access-recovery-actions';

interface NoPermissionPanelProps {
  title?: string;
  subTitle?: string;
}

export function NoPermissionPanel({
  title = '暂无权限访问该功能，请联系管理员',
  subTitle = '当前账号没有进入该页面所需的菜单或按钮权限。拥有账号管理权限的账号可在系统设置中调整账号角色和数据范围。',
}: NoPermissionPanelProps) {
  return (
    <Result
      status="403"
      title={title}
      subTitle={subTitle}
      extra={<EnterpriseAccessRecoveryActions />}
    />
  );
}
