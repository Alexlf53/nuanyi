# API-A05-RBAC-MULTI-ROLE-DATA-SCOPE-01

- 日期：2026-07-14
- 分支：`feat/api-a05-rbac-multi-role-data-scope-20260714`
- 工作树：`/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/feat/api-a05-rbac-multi-role-data-scope-20260714`

## 本轮范围

先收两个最小闭环：

1. enterprise company scope
2. platform reviewer scope

仍不扩到小程序本人范围、schema/migration 或 data scope 全域设计。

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
4. `apps/api/src/modules/foundation/auth/admin-session.service.ts`
   - 平台审核 reviewer 绑定改为复用共享 policy，不再在 session service 内保留局部 reviewerId 比较。
5. `apps/api/test/platform-audit-scope-contract.test.ts`
   - 新增聚焦合同，锁住残疾证审核这一族的最小 platform reviewer scope 口径：
     - list：当前 reviewer 只能看到未分配或分配给自己的任务；
     - detail：读取他人已分配任务保持安全 `404 DISABILITY_CERTIFICATION_AUDIT_TASK_NOT_FOUND`；
     - write：`reviewerId` 伪造为他人账号时返回结构化 `403 AUTH_REVIEWER_SCOPE_MISMATCH`。

## 验证

1. `pnpm --filter @nuanyi/api exec tsx test/enterprise-company-data-scope-contract.test.ts`
2. `pnpm --filter @nuanyi/api exec tsx test/platform-audit-scope-contract.test.ts`
3. `pnpm --filter @nuanyi/api typecheck`
4. `pnpm --filter @nuanyi/api build`
5. `git diff --check`

## 风险

1. 本轮只把 enterprise company scope 与 platform reviewer scope 各收一刀；小程序本人范围仍待后续切片。
2. 语义仍存在边界差异：企业 jobs 写操作跨公司当前是安全 `404`，平台 reviewer 详情越权当前也是安全 `404`，未统一收成 `AUTH_DATA_SCOPE_DENIED`；本轮先锁现状，不扩大到 domain/error 全链路。

## 下一步

1. 继续 `API-A05-RBAC-MULTI-ROLE-DATA-SCOPE-01` 的下一切片，优先小程序本人范围。
2. 若后续需要统一 enterprise/company 或 reviewer/detail 的 404/403 语义，再单独评估 domain 层 `ScopeMismatch` / `NotFound` 边界，不和本轮最小切片混做。

## Git

- 当前分支：`feat/api-a05-rbac-multi-role-data-scope-20260714`
- 当前提交：待本轮提交
- 工作树：验证后提交并保持 clean
