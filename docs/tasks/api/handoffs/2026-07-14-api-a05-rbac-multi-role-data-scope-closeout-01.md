# API-A05-RBAC-MULTI-ROLE-DATA-SCOPE-CLOSEOUT-01

- 日期：2026-07-14
- 分支：`feat/api-a05-rbac-multi-role-data-scope-closeout-20260714`
- 工作树：`/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/feat/api-a05-rbac-multi-role-data-scope-closeout-20260714`

## 本轮范围

只收企业职位这一条 data-scope 写路径语义：

1. 继续使用既有企业 company scope 主链
2. 把跨企业 `submit` 从安全 404 统一到结构化 403
3. 用现有 contract 锁住 detail / write 语义一致

未扩到平台账号 API、别的分页任务、PostgreSQL E2E 扩面或其他业务族。

## 本轮改动

1. `apps/api/src/modules/apps/enterprise/jobs/job-posting.application-service.ts`
   - `submit()` 在真正写入前先读取职位并执行 `assertEnterpriseCompanyScope`。
   - 因此跨企业越权写不会再走到底层“职位不存在”，而是统一落成 `403 AUTH_DATA_SCOPE_DENIED`。
2. `apps/api/test/enterprise-company-data-scope-contract.test.ts`
   - 原本：
     - cross-company detail => `403 AUTH_DATA_SCOPE_DENIED`
     - cross-company submit => `404 职位不存在`
   - 现在统一为：
     - detail => `403 AUTH_DATA_SCOPE_DENIED`
     - submit => `403 AUTH_DATA_SCOPE_DENIED`

## 验证

1. `pnpm --filter @nuanyi/api exec tsx test/enterprise-company-data-scope-contract.test.ts`
2. `pnpm --filter @nuanyi/api typecheck`
3. `pnpm --filter @nuanyi/api build`
4. `git diff --check`

## 风险

1. 本轮只统一了企业职位 `submit` 这一条写路径；`publish/offline/delete` 等其他业务族若仍存在 404/403 分裂，需要后续逐刀收口。
2. 这次统一的是“已存在资源但越权访问”的语义；真正不存在的职位仍应保持 404。

## 下一步

1. 下一刀可继续在同一企业职位族补 `publish/offline/delete` 的 scope 语义一致性。
2. 或切到另一个已落地主链业务族，继续做 detail/write 的 404/403 统一。

## Git

- 当前分支：`feat/api-a05-rbac-multi-role-data-scope-closeout-20260714`
- 当前提交：待本轮提交
- 工作树：提交后保持 clean
