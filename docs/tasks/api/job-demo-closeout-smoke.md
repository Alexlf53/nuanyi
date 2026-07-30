# 职位闭环演示 smoke runbook

更新时间：2026-07-07

用途：给组长、联调同学和用户做 API 演示前置自检。这个 runbook 只用于本地演示 smoke，不代表生产化闭环。

## 1. 适用范围

覆盖链路：

1. 企业新建职位草稿
2. 企业提交审核
3. 平台审核通过
4. 企业发布职位
5. 平台审核任务列表 `all/approved` 可查到同一条任务
6. 小程序公开职位列表/详情可查到同一 `jobId`

不覆盖：

1. 真实登录 / SSO / RBAC 生产化
2. 正式 Postgres / OSS / 审计生产 writer
3. 域名、服务器、正式环境配置

## 2. 一条命令执行

先确认本地 API 已启动并监听 `http://127.0.0.1:3001`，再执行：

```bash
pnpm --filter @nuanyi/api smoke:job-demo-closeout
```

等价命令：

```bash
pnpm --filter @nuanyi/api exec tsx scripts/job-demo-closeout-smoke.ts
```

默认会按顺序执行：

1. `GET /api/v1/health`
2. `POST /api/v1/enterprise/jobs/drafts`
3. `POST /api/v1/enterprise/jobs/:jobId/submit`
4. `POST /api/v1/admin/job-posting-audit-tasks/:auditTaskId/reviews`
5. `POST /api/v1/enterprise/jobs/:jobId/publish`
6. `GET /api/v1/admin/job-posting-audit-tasks?page=1&pageSize=20`
7. `GET /api/v1/admin/job-posting-audit-tasks?status=approved&page=1&pageSize=20`
8. `GET /api/v1/miniapp/jobs?keyword=<uniqueTitle>&city=杭州市`
9. `GET /api/v1/miniapp/jobs/:jobId`

## 3. 预期结果

成功时终端会输出每一步 `ok <step name>`，最后看到：

```text
职位闭环演示 smoke 自检通过 (...)
注意：这是演示 smoke，不代表生产化闭环。
```

关键验证点：

1. 平台审核任务列表 `all` 非空，且包含刚才创建的职位任务。
2. `status=approved` 的审核任务列表也能查到同一条任务。
3. 小程序公开列表不是空列表吞错，而是能按唯一标题筛到同一 `jobId`。
4. 小程序公开详情返回同一 `jobId`，且 `status=published`。
5. 公开 DTO 至少包含：职位名、企业名、薪资、城市、经验、学历、描述、福利、工作时间、`publishedAt`，以及安全 `companyDescription=null`。

## 4. 可选环境变量

如需覆盖默认值，可在命令前设置：

```bash
NUNYI_API_SMOKE_BASE_URL=http://127.0.0.1:3001 \
NUNYI_API_JOB_DEMO_SMOKE_TITLE_PREFIX='职位闭环演示' \
NUNYI_API_JOB_DEMO_SMOKE_CITY='杭州市' \
pnpm --filter @nuanyi/api smoke:job-demo-closeout
```

当前默认 dev session/header：

1. 企业：`company-demo-smoke`
2. 平台审核：`admin-demo-smoke-reviewer`

这是演示 smoke 的本地假定，不代表真实登录或生产 RBAC。

## 5. 失败时先看哪里

1. health 失败：
   - 先看 `GET /api/v1/health` 是否 200。
   - 确认 API 是否启动在 `3001`，或用 `NUNYI_API_SMOKE_BASE_URL` 改到正确端口。
2. 审核任务列表为空：
   - 先单独请求：
     - `/api/v1/admin/job-posting-audit-tasks?page=1&pageSize=20`
     - `/api/v1/admin/job-posting-audit-tasks?status=approved&page=1&pageSize=20`
   - 确认当前 API 是否已经包含 `API-JOB-AUDIT-TASK-LIST-APPROVED-COUNT-FIX-01`。
3. 重启后小程序看不到职位：
   - 看 `/api/v1/health` 里的 `jobPosting.persistence` 是否为 `runtimeProvider=prisma` 且 `availability=available`。
   - `unavailable` 表示 DATABASE_URL 或 Prisma 职位委托缺失，不能继续职位验收。
4. 小程序详情 404：
   - 先确认 list 里是否拿到了同一 `jobId`。
   - 若 list 有、detail 404，优先排查当前 API 是否已合入 public detail contract 修复。

## 6. 给用户验收前置自检的口径

这份 runbook 只帮助大家在用户正式验收前，快速判断 API 演示链路是否可用。它不等于“用户已验收”，也不代表：

1. 生产持久化已完成
2. 真实 RBAC 已完成
3. 正式审计、OSS、真实登录已完成

剩余生产化债务仍包括：

1. 正式 Postgres migration replay / 事务化持久化
2. 真实登录 / SSO / RBAC / data scope
3. foundation audit-log production writer
4. 正式对象存储和上传链路
