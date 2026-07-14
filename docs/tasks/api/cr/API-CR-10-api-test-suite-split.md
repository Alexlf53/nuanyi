# API-CR-10 API 测试套件拆分

## 目标

按 API 模块和 contract 类型拆分过大的测试入口，提升单任务验证速度和失败定位能力；不改变运行时代码、DTO、权限或业务状态。

## 本轮范围

- `apps/api/test`
- 必要的 API 测试脚本/运行器
- API handoff 和测试说明

只拆测试组织，不借机修复业务逻辑，不扩展到前端或 Prisma schema。

## 验收

1. 将目标大测试文件按模块拆成少量可独立运行的 contract 文件。
2. 每个新入口可单独执行，失败输出能定位到模块。
3. 保留现有关键 contract 覆盖和命令兼容性，不删除真实边界断言。
4. API typecheck、build、diff check 通过，并记录拆分前后验证命令。

## 验证

- API test suite split guard/target contracts
- `pnpm exec tsc --noEmit`
- `pnpm exec tsc -p tsconfig.build.json`
- `git diff --check`

完成前更新 API `task-handoff.md` 与本轮 handoff，提交并保持 worktree clean。
