# MP-E01-E02-APPLICATION-STATUS-MESSAGE-READBACK-01

- 日期：2026-07-10
- 负责人：小邓（小程序）

## 本轮改动

1. 投递详情读回兼容 `applicationId` 与 `interviewId`：
   - 投递消息继续直接进入投递详情。
   - 面试消息如果携带 `interviewId`，先用面试读接口解析到对应投递，再聚焦面试区。
2. 投递记录列表 DTO 预留消费 API 的 `statusSource/latestRemark`，API 给出企业处理来源和备注时，列表直接展示自然中文来源、备注和更新时间。
3. 消息页复用现有已读 adapter：
   - 点击消息先标记单条已读，再按 `relatedType/relatedId` 跳投递详情或面试聚焦详情。
   - “全部已读”调用真实已读 adapter，不再展示未完成态文案。
4. 投递记录/详情相关文案移除“本地/准备中”口径，失败时只提示保留可查看记录并可重试。

## 验证

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

## 风险 / 缺口

1. 小程序不生成企业查看、合适、不合适、取消、面试邀约消息；这些必须由 API D08/E02 写入 `/api/v1/miniapp/messages`。
2. API 当前投递列表若未返回 `statusSource/latestRemark`，列表只展示状态和更新时间；详情页仍以 status history 为准。
3. 本轮只改小程序，不改 API、shared-kernel、企业端或平台端。

## 重启 / 探活

1. 本轮包含小程序 runtime 改动，已重新执行 `@nuanyi/mp build`。
2. 未启动 dev server；继续沿现有小程序预览链路验收。
