# API-CR-05 Account RBAC Runtime E2E

## 第一切片

- 删除企业账号列表内存 mock，按当前企业从 Prisma `auth_accounts` 读回，并通过 Prisma `rbac_roles` 映射角色展示字段。
- 创建企业员工固定初始密码 `123456`，创建前校验 Admin/HR/Readonly 持久化角色存在并保存 `roleCode`。
- 列表和创建均消费 guard 注入的 header `requestContext`，保留现有 DTO 与结构化错误边界。

## 验证

- `DATABASE_URL=postgresql://nuanyi:nuanyi_dev_password@127.0.0.1:5432/nuanyi_mvp ./node_modules/.bin/tsx apps/api/test/enterprise-account-rbac-runtime-contract.test.ts`
- `pnpm --filter @nuanyi/api typecheck`
- `git diff --check`

合同覆盖三角色创建、固定初始密码登录、列表 Prisma 读回和应用重启后读回。

第二切片验证：`enterprise-account-rbac-runtime-contract.test.ts`、`pnpm --filter @nuanyi/api typecheck`、`pnpm --filter @nuanyi/api build`、`git diff --check` 均通过。

## 第二切片

- 扩展真实合同覆盖：创建员工后用固定初始密码登录，发送 reset 验证码并改密；应用重启后旧密码失败、新密码登录返回持久化 `roleCode` 且 `mustChangePassword=false`。
- 重启后的新 Bearer token 经真实 session adapter 解析，访问企业受保护路由成功，证明 auth repository/session adapter 的 Prisma 会话读回链路生效。
- 运行时代码已具备所需 Prisma `roleCode`/`mustChangePassword` 账号和会话读写，本轮补齐可执行的跨重启 HTTP 合同。

## Git 状态

- 分支：`feat/api-cr-05-account-rbac-runtime-e2e-20260713`
- 第一切片提交：`1bc81ca6`。
- 第二切片提交：`77bb327a`。
- 本次 handoff 修正提交后工作树：clean。
- 本 handoff 不代表 CR-05 其他后续切片已完成。
