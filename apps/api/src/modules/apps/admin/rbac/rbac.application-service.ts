import { Injectable, NotFoundException } from '@nestjs/common';
import { PLATFORM_ROLE_PERMISSION_PRESETS, PlatformPermissionCode, PlatformRoleCode } from '@nuanyi/shared-kernel';
import type { AdminRoleDto, AdminRoleListDto } from './rbac.dto';

const roleRows: AdminRoleDto[] = [
  {
    roleId: PlatformRoleCode.PlatformAdmin,
    roleName: '平台管理员',
    memberCount: 3,
    scopeLabel: '全局管理',
    permissionCodes: [...PLATFORM_ROLE_PERMISSION_PRESETS[PlatformRoleCode.PlatformAdmin]],
    updatedAtLabel: '刚刚',
  },
  {
    roleId: PlatformRoleCode.ServiceSupervisor,
    roleName: '客服主管',
    memberCount: 6,
    scopeLabel: '线索管理',
    permissionCodes: [...PLATFORM_ROLE_PERMISSION_PRESETS[PlatformRoleCode.ServiceSupervisor]],
    updatedAtLabel: '刚刚',
  },
  {
    roleId: PlatformRoleCode.ServiceStaff,
    roleName: '运营客服',
    memberCount: 18,
    scopeLabel: '本人线索',
    permissionCodes: [...PLATFORM_ROLE_PERMISSION_PRESETS[PlatformRoleCode.ServiceStaff]],
    updatedAtLabel: '刚刚',
  },
  {
    roleId: PlatformRoleCode.Auditor,
    roleName: '审核专员',
    memberCount: 5,
    scopeLabel: '审核中心',
    permissionCodes: [...PLATFORM_ROLE_PERMISSION_PRESETS[PlatformRoleCode.Auditor]],
    updatedAtLabel: '刚刚',
  },
];

@Injectable()
export class AdminRbacApplicationService {
  listRoles(): AdminRoleListDto {
    return { items: roleRows };
  }

  getRole(roleId: string): AdminRoleDto {
    return this.findRole(roleId);
  }

  saveRole(roleId: string, permissionCodes: PlatformPermissionCode[]): AdminRoleDto {
    const role = this.findRole(roleId);
    role.permissionCodes = [...permissionCodes];
    role.updatedAtLabel = '刚刚';
    return role;
  }

  private findRole(roleId: string) {
    const role = roleRows.find((item) => item.roleId === roleId);
    if (!role) {
      throw new NotFoundException('角色不存在');
    }
    return role;
  }
}
