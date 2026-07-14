# API-CR-09 持久化模式集中化

## 目标

集中 API 的 persistence mode 判定和 repository 选择，避免各业务模块分别读取环境变量、分别决定 Prisma/in-memory fallback；保持当前 MVP DTO、权限和业务结果不变。

## 本轮范围

- `apps/api/src/modules/foundation`
- 受影响的 repository provider/module wiring
- API contract、handoff

只做 persistence mode seam；不得扩展到 CR-10 测试目录重排、真实 OSS、Redis 或生产认证。

## 验收

1. persistence mode 由一个 foundation seam 统一解析并注入。
2. 业务模块不再各自读取 `DATABASE_URL` 或复制 fallback 判定。
3. Prisma 未配置时现有开发 fallback 行为保持一致；配置后真实 Prisma 读写路径保持一致。
4. 补 persistence mode contract，覆盖两种模式和错误边界。

## 验证

- `persistence mode contract`
- `pnpm exec tsc --noEmit`
- `pnpm exec tsc -p tsconfig.build.json`
- `git diff --check`

完成前更新 API handoff、提交并保持 worktree clean。
