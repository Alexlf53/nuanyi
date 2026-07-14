# ENTERPRISE-A05 Account UI Contract Readiness

## 状态

- A05 功能/契约提交：`eb270309`。
- 目标文件：`accounts-management-board.tsx`、`enterprise-rbac-client.ts`、A05 source guard。
- 账号列表与新增契约已明确：列表读回 `accountId/name/phone/roleName/scopeLabel/statusLabel/lastActiveAtLabel`；新增提交 `name/phone/roleCode`，初始密码由 API 负责。
- 角色分配、编辑、启用、停用、重置密码 API/DTO 未定义，页面保持 stop line，不伪造成功数据。

## 验证与阻塞

- source guard、typecheck、build、diff check 已通过。
- PostgreSQL/API 真实 smoke 未完成：当前 API 地址不可连接，Docker 无法访问 Colima socket，数据库状态无法确认。
- 未新增登录、首次改密或其他产品交互。

STATUS: contract readiness complete; runtime account smoke blocked
FILES: enterprise account UI contract, RBAC client, accounts board, handoff
BLOCKER: API/Docker/PostgreSQL unavailable in current environment
NEXT: restore API/database access, then run create/list/role/login/mustChangePassword/password-reset/restart readback smoke
RISK: unsupported account actions remain intentionally disabled
