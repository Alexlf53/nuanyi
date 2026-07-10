# MP-B04-APPLICATION-CERTIFICATION-E2E-SMOKE-01

- 日期：2026-07-10
- 负责人：小邓（小程序）

## 本轮改动

1. 复查投递前置校验主分支：可投递、简历不完整、重复投递、实名/残疾认证缺失仍各走现有主按钮分支。
2. 认证阻断时补一条更直接的页面说明：
   - 缺实名时提示“请先补充实名信息和残疾人认证资料，再继续投递”
   - 缺残疾认证时提示“请先补充残疾人认证资料，再继续投递”
3. 不新增实名认证页，继续复用 `/pages/certification/disability`。

## 验证

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

## 风险 / 缺口

1. 当前仍复用残疾人认证页承载实名与残疾证资料，属于 MVP 临时方案。
2. 这轮只做页面 smoke 收口，未增加新 guard 或新页面。

## 重启 / 探活

1. 本轮包含小程序 runtime 改动，已重新执行 `@nuanyi/mp build`。
2. 未新增本地服务依赖，继续沿现有小程序预览链路验收。
