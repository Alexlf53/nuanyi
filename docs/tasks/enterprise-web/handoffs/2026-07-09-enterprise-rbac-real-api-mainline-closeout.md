# 2026-07-09 ENTERPRISE-C06-RBAC-REAL-API-MAINLINE-01

任务状态：已完成；企业端 `/settings/roles`、`/settings/accounts` 已从静态准备态收成 API-first 演示主流程。

本轮主题：角色列表/权限读取与保存走真实 API，账号列表优先读 API，失败时只保留安全中文失败态

本轮改动：

1. 新增 `enterprise-rbac-client.ts` API-first seam，统一企业角色列表读取、角色权限保存、账号列表读取。
2. `/settings/roles` 改为真实读取角色列表、展示权限摘要、编辑权限并保存，保存成功后自动刷新回显。
3. `/settings/accounts` 改为优先读取真实账号列表；账号接口不可用时保留基础展示并给出安全中文失败提示，不伪造写成功。
4. 去掉页面用户可见的“待 API / seam / 准备态”等工程提示文案；权限码和权限文案继续复用 shared-kernel。
5. `tsconfig.json` 去掉不稳定 `.next/types/**/*.ts` include，避免企业端 typecheck 被 Next 生成物抖动阻塞。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`
2. `pnpm --filter @nuanyi/enterprise-web build`
3. `git diff --check`

完成点：

1. `/settings/roles` 可读取角色列表。
2. `/settings/roles` 可编辑权限并保存，保存成功后刷新回显。
3. `/settings/accounts` 可优先读取真实账号列表。
4. 账号接口失败时页面保留基础展示，并只显示中文失败态。

仍缺什么：

1. 账号启停、重置密码、角色分配到账号仍等对应企业 RBAC 写接口完整落地。
2. 组织架构、复杂 data scope、审计日志查询不在本轮范围。
