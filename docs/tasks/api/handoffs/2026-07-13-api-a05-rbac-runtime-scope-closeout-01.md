# API-A05-RBAC-RUNTIME-SCOPE-CLOSEOUT-01

## 任务

在本地 `main@77d52286` 的独立分支中，完成 `API-A05-RBAC-RUNTIME-ENFORCEMENT-01` 与 `API-A05-DATA-SCOPE-01` 的单包收口。

## 改动

1. 将 `RoutePermissionGuard` 注册为全局 guard；guard 按现有 route metadata 从 header session seam 建立 request context，并对无权限访问返回 `AUTH_PERMISSION_DENIED` 结构化 403。
2. 为 admin、enterprise、miniapp P0 controller 绑定 `RequireRoutePermission`；公开小程序职位列表/详情保留匿名读取，其余 miniapp 私有链路要求本人 session。
3. Header enterprise session 支持 shared-kernel 的 `enterprise_admin`、`enterprise_hr`、`enterprise_readonly` 角色权限预设。
4. 企业职位跨公司详情访问统一返回 `AUTH_DATA_SCOPE_DENIED`；平台线索列表按客服账号收窄，详情、跟进、完单复用同一数据范围 403。
5. 将 route registry 的 P0 runtime evidence 覆盖 admin/enterprise/miniapp 全部注册路由；data scope runtime evidence 覆盖平台审核、平台线索、企业公司、求职者本人和写动作，`completeDataScopeEnforcement` blocker 为 0。
6. 新增 `rbac-runtime-scope-http-contract.test.ts`，覆盖平台权限不足、企业只读写入、跨公司详情、缺失求职者 session 与本人列表读取。

## 验证

1. `pnpm --filter @nuanyi/api exec tsx test/rbac-runtime-scope-http-contract.test.ts` 通过。
2. `pnpm --filter @nuanyi/api exec tsx test/rbac-runtime-enforcement-contract.test.ts` 通过。
3. `pnpm --filter @nuanyi/api exec tsx test/rbac-data-scope-contract.test.ts` 通过。
4. `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts` 通过。
5. `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts` 通过。
6. `pnpm --filter @nuanyi/api typecheck`、`build`、`git diff --check` 在提交前执行并记录最终结果。

## 风险与边界

1. 未接真实登录，仍保留 header session seam；生产 policy source 与真实 session promotion 仍由后续生产化任务负责。
2. 未新增 DTO、seed、shared-kernel 权限码、Prisma schema 或 migration。
3. 未启动共享开发服务；HTTP contract 使用随机端口的临时 Nest 应用验证，避免影响其他 worktree。

## Git

分支：`feat/api-a05-rbac-runtime-scope-closeout`

STATUS: done
FILES: `apps/api/src/modules/foundation/auth/route-permission.guard.ts`、`apps/api/src/modules/foundation/auth/data-scope-runtime-evidence.ts`、三端 P0 controller、`apps/api/test/rbac-runtime-scope-http-contract.test.ts`、API handoff
TEST: HTTP RBAC/data-scope contract、RBAC runtime/data-scope/session seam、foundation diagnostics、typecheck、build、diff check
NEXT: 待组长从本分支验收并合并
RISK: header session seam 和 production policy source 仍是开发态；无共享服务重启与长期端口变更
