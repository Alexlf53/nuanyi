# API-B02-ENTERPRISE-AUTH-ROLECODE-01

## 任务

让企业密码和短信登录返回服务端确定的 `companyId`、`accountId`、`roleCode` 与 `token`，供既有 enterprise header session seam 使用。

## 改动

1. 企业账号记录保存服务端 `roleCode`；演示企业账号明确映射为 shared-kernel `enterprise_admin`。
2. 认证领域服务从账号角色生成 session roleCode；仅在服务端为未配置的企业账号采用稳定 `enterprise_admin` 映射，前端不参与默认或拼接。
3. 新增真实 Nest HTTP contract，覆盖密码登录、短信登录、重置密码后的重新登录，并以返回字段构造 `EnterpriseSessionService` header session。

## 验证

1. 新增 HTTP contract 先失败：企业登录 session 缺少 `roleCode`。
2. `pnpm --filter @nuanyi/api exec tsx test/enterprise-auth-rolecode-http-contract.test.ts` 通过。
3. `pnpm --filter @nuanyi/api exec tsx test/auth-mainline-contract.test.ts` 通过。
4. `pnpm --filter @nuanyi/api typecheck`、`pnpm --filter @nuanyi/api build`、`git diff --check` 通过。

## 风险与边界

1. 未接真实外部 session 或短信供应商，保留现有开发态 token 与 header session seam。
2. 未修改企业前端、DTO、shared permission code、数据库 schema 或 migration。
3. HTTP contract 使用随机端口临时 Nest 应用并主动关闭，无共享 API 服务需要重启。

## Git

分支：`feat/api-enterprise-auth-rolecode`
工作树：本提交后 clean

STATUS: needs-review
FILES: auth contracts/repository/domain、enterprise auth HTTP contract、API handoff
TEST: enterprise auth HTTP contract、auth mainline contract、typecheck、build、diff check 均通过
NEXT: 交组长验收并合入
RISK: 企业账号未配置角色时服务端固定映射为 `enterprise_admin`，真实账号/角色持久化接入后应以持久化角色为准
