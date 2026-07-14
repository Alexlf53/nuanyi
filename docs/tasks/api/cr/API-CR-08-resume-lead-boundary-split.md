# API-CR-08 简历与线索边界拆分

## 目标

在不改变现有 DTO、路由、权限和状态语义的前提下，明确 resume、application、interview、delivery lead 的依赖方向，减少跨模块直接调用。

## 本轮范围

- `apps/api/src/modules/domain/applications`
- `apps/api/src/modules/apps/admin/application-leads`
- `apps/api/src/modules/apps/enterprise/applications`
- `apps/api/src/modules/apps/miniapp/applications`
- `apps/api/test`

只处理一个最小边界切片；不得顺带做 CR-09 持久化模式集中化、CR-10 测试目录重排或任何前端改动。

## 验收

1. 明确并落地一个跨模块 port/interface，调用方不再直接依赖另一模块的具体 repository/service。
2. 现有 controller、DTO、权限、data scope、状态机和错误包络保持不变。
3. Prisma 与内存 fallback 行为一致，现有投递/面试/线索 contract 继续通过。
4. 新增边界 contract，覆盖正常读写和未授权路径。

## 验证

- `resume lead boundary contract`
- `pnpm exec tsc --noEmit`
- `pnpm exec tsc -p tsconfig.build.json`
- `git diff --check`

完成前更新 API `task-handoff.md` 与本轮 handoff，提交并保持 worktree clean。
