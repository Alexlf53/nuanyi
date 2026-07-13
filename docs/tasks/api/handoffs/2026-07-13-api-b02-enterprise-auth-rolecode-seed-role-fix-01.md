# API-B02-ENTERPRISE-AUTH-ROLECODE-01 CR 修复

## 任务

修复企业种子账号创建时遗漏 `roleCode`，导致认证领域服务只能走 fallback 的问题。

## 改动

1. `AuthRepository.seed()` 将 `input.roleCode` 写入账号记录。
2. 既有 auth mainline contract 直接读取服务端种子企业账号，断言其 roleCode 为 `enterprise_admin`；登录 HTTP contract 继续验证该字段进入 session/header seam。

## 验证

1. 新断言先按预期失败：种子企业账号 roleCode 为 `undefined`。
2. `pnpm --filter @nuanyi/api exec tsx test/auth-mainline-contract.test.ts` 通过。
3. `pnpm --filter @nuanyi/api exec tsx test/enterprise-auth-rolecode-http-contract.test.ts` 通过。
4. `pnpm --filter @nuanyi/api typecheck`、`pnpm --filter @nuanyi/api build`、`git diff --check` 通过。

## 风险与边界

1. 未接真实外部 session、短信或账号角色持久化；当前 roleCode 仍来自服务端内存账号记录。
2. 未改 main、企业前端、DTO、shared permission code、schema 或 migration。

## Git

分支：`feat/api-enterprise-auth-rolecode`
工作树：本提交后 clean

STATUS: needs-review
FILES: auth repository、auth mainline contract、API handoff
TEST: auth mainline、enterprise auth HTTP、typecheck、build、diff check 均通过
NEXT: 交组长复审
RISK: 真实账号角色持久化接入后需保持该字段透传
