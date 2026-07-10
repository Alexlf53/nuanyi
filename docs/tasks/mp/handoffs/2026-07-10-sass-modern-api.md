# MP-SASS-MODERN-API-01

日期：2026-07-10
负责人：老梁（集成修复）

## 症状与根因

小程序 H5 构建会为每个 SCSS 单元输出 Sass `legacy-js-api` deprecated warning。`apps/mp` 已安装 `sass-embedded`，但 Vite 配置未声明现代编译 API，因此 Vite 5 仍使用 legacy API。

## 改动

1. `vite.config.ts` 的 SCSS 预处理器显式使用 `api: 'modern-compiler'`。
2. 新增源码回归检查，防止配置退回 legacy Sass API。

## 验证

1. `node --experimental-strip-types apps/mp/scripts/verify-miniapp-sass-modern-api.ts`：通过。
2. `pnpm --filter @nuanyi/mp typecheck`：通过。
3. `pnpm --filter @nuanyi/mp build`：通过，未再输出 `legacy-js-api` warning。
4. `git diff --check`：通过。

## 风险 / 未完成

无运行时业务改动；未修改页面、状态、API 契约或样式内容。

