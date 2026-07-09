# 2026-07-09 admin-rbac-mainflow-closeout-01

## 主题
平台端 RBAC 主流程收口。

## 本轮改动
- `settings/roles` 从纯静态卡片改成可验收的角色列表 + 权限查看/勾选主流程。
- 权限名称与说明直接复用 shared-kernel `platformPermissionDefinitions`，不在页面散落新权限表。
- 保存按钮明确为准备态提示，等待真实 `admin.settings.roles.write` API；不伪造成功。

## 关键文件
- `apps/admin-web/src/features/platform-pages/settings/roles-page.tsx`

## API 仍缺
- 本地仓库未见 admin roles read/write controller；真实角色列表、详情、保存回流仍需 API 落地。
