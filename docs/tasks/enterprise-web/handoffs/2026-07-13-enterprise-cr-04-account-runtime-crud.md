# ENTERPRISE-CR-04 Account Runtime CRUD

## 改动

- 账号列表消费企业 API `GET /api/v1/enterprise/accounts`，数据范围使用 API `scopeLabel`，摘要从读回列表派生。
- 新增账号表单调用现有 `POST /api/v1/enterprise/accounts`，仅提交姓名、手机号和 API 角色码；初始密码与权限由 API 负责。
- 角色列表与权限保存继续使用 Bearer transport；保存成功后重新请求角色列表，失败时清空旧权限数据并展示正式错误态。
- 未修改 API、shared-kernel、登录/首次改密交互或其他企业页面。

## 验证

- `node apps/enterprise-web/scripts/verify-enterprise-rbac-api-readback.mjs`：通过。
- `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
- `pnpm --filter @nuanyi/enterprise-web build`：通过。
- `git diff --check`：通过。
- `DATABASE_URL=postgresql://nuanyi:nuanyi_dev_password@127.0.0.1:5432/nuanyi_mvp pnpm --filter @nuanyi/api exec tsx test/enterprise-account-rbac-runtime-contract.test.ts`：通过，覆盖三角色创建、列表/角色读回、初始密码 `123456`、`mustChangePassword=true`、改密、API 重启后新密码登录。
- API `http://127.0.0.1:4312/api/v1/health`：HTTP 200，diagnostics 显示 `databaseUrlConfigured=true`。
- 企业端 `http://127.0.0.1:4313/settings/accounts`、`/settings/roles`：HTTP 200；服务由 `NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:4312` 启动。

## 风险与未完成事项

- 本地真实 PostgreSQL/API 闭环已通过；仍可在集成环境补充浏览器交互级 401/403 观测。
- 账号编辑、启停、重置密码仍保持 API 尚未接通的禁用占位，不在本轮新增接口。

## Git 状态

- 分支：`feat/enterprise-cr-04-account-runtime-crud-20260713`
- 功能提交：`bd1abfdd`。
- 文档提交：本轮文档提交（见当前 HEAD）。
- 工作树：clean。

STATUS: done
FILES: enterprise account/role boards, enterprise RBAC client, handoff
TEST: source acceptance, PostgreSQL/API runtime smoke, typecheck, build, diff check passed
NEXT: integration browser-level 401/403 observation
RISK: account mutation actions beyond create remain out of scope
