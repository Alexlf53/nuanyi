# 小程序 handoff：我的页求职准备度收口

更新日期：2026-07-08

## 主题

`先讲清求职准备度，再引导补资料`

## 改动范围

1. `apps/mp/src/components/profile/ProfileResumeCard.vue`
2. `apps/mp/src/components/profile/ProfileLargeModeView.vue`
3. `apps/mp/src/pages/profile/index.vue`

## 本轮改动

1. 将“简历完整度”收口为“求职准备度”，补充完成度摘要。
2. 大字模式同步求职准备度口径，并补资料补齐提示。
3. 页面补一条轻提示，统一“先看准备度，再补认证和简历资料”的阅读顺序。

## 未改范围

1. 不改 API、shared-kernel、企业端、平台端。
2. 不新增状态机、tab、guard 或临时成功态。

## 验证

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

结果：以上命令通过；Sass legacy JS API warning 为既有非阻断。

## 风险

1. 本轮只收现有字段展示和弱提示文案，不改变数据来源。
2. 当前非现场验收包，本轮无需额外重启 dev server。
