# API 职位审核 Keyword 服务端契约

## 目标

为平台职位审核列表正式增加 `keyword` 查询契约，将职位标题/企业名称筛选下推到 API/Prisma，保持现有分页、权限、数据范围和 DTO 兼容。

## 范围

- `apps/api/src/modules/apps/admin/job-posting-audit`
- 职位查询 DTO、domain/repository Prisma where
- API contract、handoff

不修改平台页面、不扩展企业/小程序职位搜索，不引入新状态或 schema 迁移。

## 验收

1. admin 职位审核列表 DTO/controller 接受可选 `keyword`。
2. Prisma 查询按职位标题或企业名称执行服务端过滤，并与 `page/pageSize/count` 同步。
3. 内存 fallback 与 Prisma 结果口径一致；未传 keyword 行为不变。
4. 未授权请求仍返回结构化 401/403。
5. 新增 keyword pagination contract，覆盖命中、未命中、空页和总数。

## 验证

- admin job audit keyword pagination contract
- `pnpm exec tsc --noEmit`
- `pnpm exec tsc -p tsconfig.build.json`
- `git diff --check`

完成前更新 API handoff、提交并保持 worktree clean。
