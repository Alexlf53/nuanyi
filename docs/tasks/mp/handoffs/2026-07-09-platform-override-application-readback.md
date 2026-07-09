# MP-PLATFORM-OVERRIDE-APPLICATION-READBACK-01

- 日期：2026-07-09
- 负责人：小邓（小程序）

## 本轮改动

1. 投递详情补充“本次反馈”信息块，展示状态来源、最新说明和更新时间。
2. 面试/投递读回里的 `platform` 来源统一展示为“平台客服”，让求职者能看懂是平台客服代企业同步反馈。
3. 站内消息继续沿用 `/api/v1/miniapp/messages`，平台代录相关 `application/interview` 消息保持能跳投递详情，并把对象文案收成“投递反馈/面试反馈”。

## 验证

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

## 风险 / 缺口

1. 当前主要读回面试相关状态历史；如果 API 后续补完整 application detail/status history，小程序可以继续把纯投递状态节点一并读回。
2. 消息跳转仍只覆盖 `application/interview` 两类 `relatedType`；新增业务对象类型时需要再补目标映射。

## 重启 / 探活

1. 本轮包含小程序 runtime 改动，已重新执行 `@nuanyi/mp build`。
2. 未新增本地服务依赖，继续沿现有小程序预览链路验收。
