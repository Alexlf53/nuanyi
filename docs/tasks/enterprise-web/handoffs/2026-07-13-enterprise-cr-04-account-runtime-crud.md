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
- 真实 API 合同 smoke 未能执行：当前环境未设置 `DATABASE_URL`，且 worktree 依赖中无 `tsx` 命令。

## 风险与未完成事项

- 需在配置数据库和 API 测试运行器的集成环境执行账号创建、列表读回、角色保存后的持久化刷新及 401/403 smoke。
- 账号编辑、启停、重置密码仍保持 API 尚未接通的禁用占位，不在本轮新增接口。

## Git 状态

- 分支：`feat/enterprise-cr-04-account-runtime-crud-20260713`
- 功能提交：`bd1abfdd`。
- 文档提交：本轮文档提交（见当前 HEAD）。
- 工作树：clean。

STATUS: done
FILES: enterprise account/role boards, enterprise RBAC client, handoff
TEST: source acceptance, typecheck, build, diff check passed; real API smoke blocked by environment
NEXT: integration environment real API readback and 401/403 smoke
RISK: no local DATABASE_URL/tsx; account mutation actions beyond create remain out of scope
