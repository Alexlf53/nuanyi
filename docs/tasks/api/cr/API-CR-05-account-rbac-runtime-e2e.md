# API-CR-05 Account RBAC Runtime E2E

## 目标

把企业员工账号、角色绑定和首次密码状态接到真实 Prisma/API/session 链路，完成可重复的 HTTP + PostgreSQL 验收。

## 只改范围

- `apps/api/src/modules/apps/enterprise/rbac`
- `apps/api/src/modules/domain/auth`
- `apps/api/src/modules/foundation/auth`
- `prisma/schema.prisma` 与必要 migration
- `apps/api/test`
- `docs/tasks/api`

## 验收

1. 企业管理员通过现有 API 创建员工账号，固定初始密码 `123456`，角色为 Admin/HR/Readonly 之一，账号和角色绑定写入 PostgreSQL。
2. 企业账号列表、详情或等价读接口从 Prisma 读回，不再使用内存 `accounts` mock；重复创建按现有结构化错误返回。
3. 新员工使用 `123456` 登录，session 返回对应 `roleCode` 和 `mustChangePassword: true`；修改密码后重启 API，旧密码失败、新密码成功且 `mustChangePassword: false`。
4. 企业角色权限修改通过 Prisma source 读回，并影响下一次 session 的运行时权限；未授权请求保持结构化 401/403。
5. 不改变 DTO 命名、首次改密产品交互，不实现真实外部登录、不进入数据范围或其他端改动。
6. 真实 PostgreSQL/HTTP contract、typecheck、build、diff check、handoff、commit、clean 全部完成。

## 约束

一次只做本任务；先确认目标文件和 worktree，再实现 3-5 个文件切片。不得提前进入 API-CR-06 或改企业端页面。
