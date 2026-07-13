# API-CR-01 Auth Source Unification

## 目标

企业员工账号创建、密码登录、验证码改密、session 读取和 `mustChangePassword` 更新必须使用同一份 Prisma `auth_accounts` 数据。现有内存 `AuthRepository` 不得再作为企业账号运行时真源。

## 只读范围

1. `apps/api/src/modules/domain/auth/auth.contracts.ts`
2. `apps/api/src/modules/domain/auth/auth.domain-service.ts`
3. `apps/api/src/modules/domain/auth/auth.repository.ts`
4. `apps/api/src/modules/domain/auth/auth.module.ts`
5. `apps/api/src/modules/foundation/auth/session-adapter.ts`
6. 当前企业账号 Prisma repository、auth module provider 和相关 auth tests

不要读取或修改 RBAC migration、路由 guard、workbench、resume lead、其他 CR 任务文件。

## 实施范围

1. 为企业 surface 提供 Prisma-backed `AuthRepositoryPort` 路径，至少覆盖账号按手机号读取、密码更新、session 保存/读取。
2. 企业员工创建后以固定初始密码 `123456` 登录成功，session 返回 `mustChangePassword: true`。
3. 企业改密成功后，Prisma 账号密码与 `mustChangePassword: false` 一起持久化；重启/新 repository 后以新密码登录成功。
4. 既有 admin、miniapp 演示认证不得被本任务改变；内存实现如保留，必须不能参与企业真实认证路径。
5. 不实现首次登录弹窗、业务接口限制、角色授权解析或角色 migration。

## 验收

1. 正常 API 流程创建企业员工。
2. 该员工用 `123456` 密码登录，session 含 `mustChangePassword: true`。
3. 通过现有企业改密流程修改密码；数据库读回 `mustChangePassword: false`。
4. 新建 repository/重启应用后，旧密码失败、新密码成功。
5. admin、miniapp 既有 auth contract 继续通过。

## 最小验证

```bash
DATABASE_URL=postgresql://nuanyi:nuanyi_dev_password@127.0.0.1:5432/nuanyi_mvp pnpm --filter @nuanyi/api exec tsx <本轮真实 PostgreSQL contract>
pnpm --filter @nuanyi/api typecheck
pnpm --filter @nuanyi/api build
git diff --check
```

## 收尾

更新本轮 API handoff 与 `task-handoff.md`，记录真实 PostgreSQL 命令、未触及的产品体验和 git 状态。完成后停在当前任务，等待组长 CR，不领取 `API-CR-02`。
