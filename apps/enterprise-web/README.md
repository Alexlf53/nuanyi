# 暖益企业端

企业招聘管理 Web，覆盖工作台、企业资料、职位、投递、面试及账号角色管理。

## 本地启动

在仓库根目录安装依赖后启动：

```bash
pnpm install
pnpm --filter @nuanyi/enterprise-web dev
```

默认入口为 `http://localhost:3000`。生产构建与启动：

```bash
pnpm --filter @nuanyi/enterprise-web build
pnpm --filter @nuanyi/enterprise-web start
```

## API 与认证

企业端默认请求正式 API。`NEXT_PUBLIC_API_BASE_URL` 优先于 `NEXT_PUBLIC_NUANYI_API_BASE_URL`；可传 API 根地址、`/api` 或 `/api/v1`，客户端会归一到 `/api/v1`。未配置时使用同源 `/api/v1`。

登录 session 仅保存 API token、`roles[]`、`permissions[]`、账号与企业标识及可选展示名称。业务请求统一通过 `enterprise-api-transport` 发送 `Authorization: Bearer <token>`。缺 token 不发送旧身份或角色 header；缺 roles 或 permissions 的 session 会 fail-closed 并要求重新登录。`roleCode` 不用于运行时授权。

`NEXT_PUBLIC_ENTERPRISE_JOB_API_SOURCE=mock` 是职位 fixture 的显式开关；不设置时职位走 API。API 网络、401/403 或 5xx 错误不会静默回退 mock。

## 常用命令

```bash
pnpm --filter @nuanyi/enterprise-web lint
pnpm --filter @nuanyi/enterprise-web typecheck
pnpm --filter @nuanyi/enterprise-web build
pnpm --filter @nuanyi/enterprise-web test:protection
pnpm --filter @nuanyi/enterprise-web verify:source-guards
pnpm --filter @nuanyi/enterprise-web verify:rbac-api-readback
pnpm --filter @nuanyi/enterprise-web verify:auth-api-consumption
```

`verify:source-guards` 从 `apps/enterprise-web` 目录执行其脚本链；单个 `scripts/*.mjs` 也应在该目录运行，保证相对路径正确。

## 手动验收入口

| 页面 | 入口 | 核对重点 |
| --- | --- | --- |
| 工作台 | `/dashboard` | 汇总读取、错误态与刷新 |
| 企业资料 | `/company` | 认证状态、资料与文件流程 |
| 职位管理 | `/jobs`、`/jobs/new` | API 列表、发布、提审、上下架与失败反馈 |
| 收到的简历 | `/applications` | 筛选、详情、投递动作与真实错误态 |
| 面试邀请 | `/interviews` | 筛选、详情、状态动作与刷新 |
| 账号管理 | `/settings/accounts` | API 账号读回、多角色保存与权限失败提示 |
| 角色管理 | `/settings/roles` | 角色读回、权限保存、停用与删除保护反馈 |

受保护页面由 `permissions[]` 决定菜单、路由和按钮表现。账号与角色管理需要 API 返回的 `RbacManage` 权限；无权限状态应展示正式拒绝或重新登录路径，而不是本地管理员回退。
