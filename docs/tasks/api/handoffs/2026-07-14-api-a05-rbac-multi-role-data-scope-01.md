# API-A05-RBAC-MULTI-ROLE-DATA-SCOPE-01

- 日期：2026-07-14
- 分支：`feat/api-a05-rbac-multi-role-data-scope-20260714`
- 工作树：`/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/feat/api-a05-rbac-multi-role-data-scope-20260714`

## 本轮范围

先收 enterprise company scope 的第一个最小闭环，不扩到平台审核员、小程序本人范围、schema/migration 或 data scope 全域设计。

## 本轮改动

1. `apps/api/src/modules/foundation/auth/data-scope-policy.ts`
   - 新增 `assertEnterpriseCompanyScope()`，把企业 company scope 拒绝统一到 `AUTH_DATA_SCOPE_DENIED`。
2. `apps/api/src/modules/apps/enterprise/jobs/job-posting.application-service.ts`
   - 企业职位详情读取改为复用共享 company scope policy，不再在 app service 内写局部比较逻辑。
3. `apps/api/test/enterprise-company-data-scope-contract.test.ts`
   - 新增聚焦合同，锁住 enterprise jobs 这一族的最小 company scope 口径：
     - list 只能看到本企业职位；
     - detail 跨企业返回结构化 `403 AUTH_DATA_SCOPE_DENIED`；
     - write（submit）跨企业继续被安全拦住，当前返回安全 `404 职位不存在`；
     - 合同使用独立 job store，避免本地持久化残留串数据。

## 验证

1. `pnpm --filter @nuanyi/api exec tsx test/enterprise-company-data-scope-contract.test.ts`
2. `pnpm --filter @nuanyi/api typecheck`
3. `pnpm --filter @nuanyi/api build`
4. `git diff --check`

## 风险

1. 本轮只把 enterprise company scope 落到共享 policy + enterprise jobs detail/list/write 合同；平台审核员、小程序本人范围仍待后续切片。
2. 企业 jobs 写操作的跨公司拒绝当前仍走安全 `404` 语义，没有统一收成 `AUTH_DATA_SCOPE_DENIED`；这次先不改 domain 全链路，避免扩大影响面。

## 下一步

1. 继续 `API-A05-RBAC-MULTI-ROLE-DATA-SCOPE-01` 的下一切片，优先平台审核员或小程序本人范围。
2. 若后续需要统一企业 jobs 写操作错误语义，再单独评估 domain 层 `ScopeMismatch`/`JobNotFound` 边界，不和本轮最小切片混做。

## Git

- 当前分支：`feat/api-a05-rbac-multi-role-data-scope-20260714`
- 当前提交：待本轮提交
- 工作树：验证后提交并保持 clean
