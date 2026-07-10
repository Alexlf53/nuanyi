# B04 投递前置实名/残疾人认证 precheck 演示闭环

- 日期：2026-07-10
- 负责人：小邓（小程序）

## 本轮改动

1. miniapp application precheck mapper 增加 `realname_required`、`disability_certification_required` 两条 block reason 文案。
2. 投递前置校验页命中这两类原因时，主按钮统一显示“去认证”，跳到现有 `/pages/certification/disability`。
3. 保留原有分支：简历不完整去简历、重复投递看记录、可投递时确认投递。

## 验证

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

## 风险 / 缺口

1. 当前 MVP 仍复用残疾人认证入口承载实名+残疾证资料，没有单独实名认证页。
2. 依赖 API 侧按约定返回 `realname_required`、`disability_certification_required`。

## 重启 / 探活

1. 本轮包含小程序 runtime 改动，已重新执行 `@nuanyi/mp build`。
2. 未新增本地服务依赖，继续沿现有小程序预览链路验收。
