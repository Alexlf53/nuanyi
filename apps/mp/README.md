# 小程序验证

所有命令在仓库根目录执行。验证结果分为两类：源码 guard、lint、typecheck 和 H5 build 的失败属于源码或构建问题；脚本明确输出“验证环境未准备”时，表示 API、数据库、端口或预览构建未满足，不能记录为通过，也不能用跳过替代验证。

## 推荐顺序

1. 先运行不依赖服务的检查：

   ```bash
   pnpm --filter @nuanyi/mp verify:preflight
   pnpm --filter @nuanyi/mp lint
   pnpm --filter @nuanyi/mp typecheck
   pnpm --filter @nuanyi/mp build
   ```

2. 需要本地 API 的 smoke 前，准备 `.env` 中的 `DATABASE_URL`，启动 PostgreSQL 并执行 Prisma migration；再启动 API：

   ```bash
   docker compose -f docker-compose.dev.yml up -d
   pnpm db:migrate --name init
   pnpm --filter @nuanyi/api start:dev
   curl -fsS http://127.0.0.1:3001/api/v1/health
   ```

3. API health 返回 200 且 `ok=true` 后，再运行依赖已启动 API `127.0.0.1:3001` 的 smoke：

   ```bash
   pnpm --filter @nuanyi/mp verify:runtime:job-preview
   pnpm --filter @nuanyi/mp verify:runtime:disability
   ```

   `verify:runtime:job-preview` 会创建和审核本地联调职位；其 API 需具备可写的开发数据存储。`verify:runtime:disability` 要求 health diagnostics 显示 Prisma 持久化。

4. 下列脚本自行启动临时 Nest API，不能同时有服务占用 `127.0.0.1:3001`。认证 smoke 使用开发认证数据；投递 E2E 还要求数据库已有 `job-demo-1`：

   ```bash
   pnpm --filter @nuanyi/mp verify:runtime:auth
   DATABASE_URL="$DATABASE_URL" pnpm --filter @nuanyi/mp verify:runtime:application
   ```

5. 微信预览先生成产物，再导入微信开发者工具。`verify:weixin-preview` 只校验已经生成的目录；没有先运行 `build:mp-weixin` 时会明确报环境未准备，而不是源码通过：

   ```bash
   pnpm --filter @nuanyi/mp build:mp-weixin
   pnpm --filter @nuanyi/mp verify:weixin-preview
   ```

   使用微信开发者工具导入 `apps/mp/dist/build/mp-weixin`。真机预览不能使用本机 `127.0.0.1:3001`，需配置可由设备访问的 `VITE_MP_API_BASE_URL`。
