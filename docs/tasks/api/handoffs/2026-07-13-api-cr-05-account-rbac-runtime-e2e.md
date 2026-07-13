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

## 下一切片

- 接通 auth repository/session adapter 的 `roleCode`、`mustChangePassword` 持久化登录读回与改密后重启验证。
- 本 handoff 不代表 CR-05 完成。

## Git 状态

- 分支：`feat/api-cr-05-account-rbac-runtime-e2e-20260713`
- 第一切片提交前工作树应为 clean。
