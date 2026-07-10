# ADMIN-E10-ROLE-SETTINGS-RUNTIME-CLOSEOUT-01

日期：2026-07-10
负责人：小毛
分支：`feat/admin-e10-role-settings-runtime-closeout`

## 任务

平台端系统设置收口：`/settings/roles` 保留真实角色查询/保存主链，移除无效动作；`/settings/logs` 保持真实 API 错误态，不造本地成功日志。

## 改动

1. `admin-rbac-client.ts` 去掉本地角色样例和环境分支，角色列表、详情、保存只走 `/api/v1/admin/settings/roles`。
2. `roles-page.tsx` 移除“导出配置”和空查询按钮；关键词筛选保留为即时本地筛选。
3. 保存角色后调用详情接口读回当前角色，并更新右侧权限明细和列表行；保存失败使用中文错误提示。

## 验证

- `pnpm --filter @nuanyi/admin-web typecheck`：通过。
- `pnpm --filter @nuanyi/admin-web build`：通过。
- `git diff --check`：通过。
- `curl --connect-timeout 5 -I http://127.0.0.1:3003/settings/roles`：HTTP 200。
- `curl --connect-timeout 5 -I http://127.0.0.1:3003/settings/logs`：HTTP 200。

## 风险 / Stop Line

`/settings/logs` 仍依赖平台操作日志查询 API；接口缺失时只展示中文加载失败，不展示本地日志数据。

## Git

本轮提交包含角色权限页、RBAC adapter 和平台 handoff。
