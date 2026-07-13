# API-CR-01 Auth Source Unification

## 目标

企业员工账号创建、密码登录、验证码改密、session 读取和 `mustChangePassword` 更新必须使用同一份 Prisma `auth_accounts` 数据。现有内存 `AuthRepository` 不得再作为企业账号运行时真源。

## 只读范围

1. `apps/api/src/modules/domain/auth/auth.contracts.ts`
2. `apps/api/src/modules/domain/auth/auth.domain-service.ts`
3. `apps/api/src/modules/domain/auth/auth.repository.ts`
4. `apps/api/src/modules/domain/auth/auth.module.ts`
5. `apps/api/src/modules/foundation/auth/session-adapter.ts`
6. `apps/api/src/modules/apps/enterprise/rbac` 中企业账号创建与 Prisma repository 的最小路径
7. `prisma/schema.prisma`、本任务新增的 auth migration 和相关 auth tests

不要读取或修改既有 RBAC migration、路由 guard、workbench、resume lead、其他 CR 任务文件。

## 实施范围

1. 补齐企业 auth 真源所缺的最小 Prisma schema 字段、migration 和 repository；`auth_accounts` 必须保存企业账号的 roleCode 与 `mustChangePassword`。
2. 为企业 surface 提供 Prisma-backed `AuthRepositoryPort` 路径，至少覆盖账号按手机号读取、密码更新、session 保存/读取。
3. 补齐创建企业员工所需的最小 repository/API 编排，创建后以固定初始密码 `123456` 登录成功，session 返回 `mustChangePassword: true`。
4. 企业改密成功后，Prisma 账号密码与 `mustChangePassword: false` 一起持久化；重启/新 repository 后以新密码登录成功。
5. 既有 admin、miniapp 演示认证不得被本任务改变；内存实现如保留，必须不能参与企业真实认证路径。
6. 不实现首次登录弹窗、强制改密拦截、业务接口限制、角色授权解析、角色权限迁移或 RBAC CRUD。

本轮例外：为证明重启后的 HR token 不会获得管理员权限，允许补齐已有 `roleCode` 的最小 Admin/HR 权限解析；不扩展为完整 API-CR-02。

## 验收

1. 正常 API 流程创建企业员工。
2. 该员工用 `123456` 密码登录，session 含 `mustChangePassword: true`。
3. 通过现有企业改密流程修改密码；数据库读回 `mustChangePassword: false`。
4. 新建 repository/重启应用后，旧密码失败、新密码成功。
5. admin、miniapp 既有 auth contract 继续通过。
6. 重启后持久化 HR token 调创建员工返回结构化 403，管理员 token 返回 201。

## 最小验证

```bash
DATABASE_URL=postgresql://nuanyi:nuanyi_dev_password@127.0.0.1:5432/nuanyi_mvp pnpm --filter @nuanyi/api exec tsx <本轮真实 PostgreSQL contract>
pnpm --filter @nuanyi/api typecheck
pnpm --filter @nuanyi/api build
git diff --check
```

## 收尾

更新本轮 API handoff 与 `task-handoff.md`，记录真实 PostgreSQL 命令、未触及的产品体验和 git 状态。完成后停在当前任务，等待组长 CR，不领取 `API-CR-02`。
