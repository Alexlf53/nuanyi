# MP-D06-APPLICATION-CREATE-READBACK-01

- 日期：2026-07-10
- 负责人：小邓（小程序）

## 本轮改动

1. 小程序投递记录 adapter 接入 API 读路径：
   - `GET /api/v1/miniapp/applications`
   - `GET /api/v1/miniapp/applications/:applicationId`
2. 投递记录 mapper 消费 API 返回的 application status、status history、sourceType、remark、updatedAt，列表和详情展示最新进度、来源、原因/备注和时间线。
3. 投递 create 成功后，优先用 API 详情读回刚生成的投递记录；详情未同步成功时才保留 create 返回结果生成的最小记录。
4. 记录页继续加载 `/api/v1/miniapp/messages`，投递成功、线索处理、企业查看等消息由 API 返回后自然出现在消息面板；API 没给则不在小程序端造消息。
5. 保留投递前置校验既有分支：可投递、简历不完整、重复投递、实名/残疾证认证缺失。

## 验证

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

## 风险 / 缺口

1. API 当前投递记录 DTO 不带薪资和地区，小程序列表先显示“薪资见职位详情 / 地点见职位详情”。
2. 消息面板不生成本地消息；需要 API D06/E02 写入站内消息后才能看到投递成功、线索处理、企业查看等完整消息。
3. 本轮只改小程序，不改 API、shared-kernel、企业端或平台端。

## 重启 / 探活

1. 本轮包含小程序 runtime 改动，已重新执行 `@nuanyi/mp build`。
2. 未新增本地服务依赖，未启动 dev server；继续沿现有小程序预览链路验收。
