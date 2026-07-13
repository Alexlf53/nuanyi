# ADMIN-CR-04 Material Proxy Authorization

## 改动

- 材料代理 route 只接受当前请求的 Bearer session，缺失身份、空 `materialId`、401/403、非 2xx 或上游无内容时统一返回安全错误。
- 代理请求转发 Authorization 并跟随上游受控响应，在平台 route 内流式返回内容，仅保留内容类型/处置头，不把私有 URL 或 redirect 暴露给浏览器。
- 材料预览通过 `getAdminSession()` 携带 Bearer 请求受控入口，读取失败显示“暂不可查看”，无材料 ID 不生成可用入口；不回退 demo、mock 或静态 URL。
- 新增 `admin-material-proxy-authorization.typecheck.ts` source guard；未改 API、DTO、材料状态或其他页面。

## 验证

- `node /Users/hada6/Desktop/工作/暖益/MVP/node_modules/.pnpm/tsx@4.22.4/node_modules/tsx/dist/cli.mjs scripts/source-guards/admin-material-proxy-authorization.typecheck.ts`：通过。
- `pnpm --filter @nuanyi/shared-kernel build`：通过。
- `pnpm --filter @nuanyi/admin-web typecheck`：通过。
- `pnpm --filter @nuanyi/admin-web build`：通过。
- `git diff --check`：通过。

## Git

- 分支：`fix/admin-cr-04-material-proxy-authorization-20260713`。
- 基线：`main@4eca56b9`。
- 运行时代码提交：`94f43c6e fix: authorize admin material proxy access`。
- 文档修正：本段修正单独提交；提交后工作树 clean。

## 风险与下一步

- 未启动本地 API/浏览器服务；本轮验收覆盖 source guard、类型检查、生产构建和 diff check。
- 等待 CR-04 合并，不进入后续 CR。
