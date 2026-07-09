# API-MP-STATION-MESSAGES-MVP-01

日期：2026-07-09
负责人：小习
状态：已完成

## 本轮目标

补小程序站内消息 P0 API，支持消息列表、未读数、单条已读、全部已读，并接入最小消息生成。

## 实际改动

1. 新增 `apps/api/src/modules/foundation/messages/*`
   - in-memory 站内消息仓储与 service
   - 字段：`messageId/userId/type/title/summary/relatedType/relatedId/readAt/createdAt`
   - 预置 dev seed，含“企业已查看您的简历”演示消息
2. 新增小程序消息接口
   - `GET /api/v1/miniapp/messages`
   - `GET /api/v1/miniapp/messages/unread-count`
   - `POST /api/v1/miniapp/messages/:messageId/read`
   - `POST /api/v1/miniapp/messages/read-all`
   - 小程序后续需从旧 notifications 本地读口径切到 `messages` API
3. 接入最小消息生成
   - 小程序投递成功：写 `delivery_progress`
   - 残疾证审核通过/驳回：写 `system`
   - 面试相关 service 已补最小写入口，当前本轮 contract 不把它当稳定验收项
4. 新增 `apps/api/test/miniapp-station-messages-contract.test.ts`
   - 锁住小程序消息读链、投递成功消息、残疾证审核结果消息、已读能力

## 验证

1. `pnpm --filter @nuanyi/api exec tsx test/miniapp-station-messages-contract.test.ts` 通过
2. `pnpm --filter @nuanyi/api exec tsx test/resume-lead-miniapp-application-contract.test.ts` 通过
3. `pnpm --filter @nuanyi/api exec tsx test/disability-certification-acceptance-contract.test.ts` 通过
4. `pnpm --filter @nuanyi/api typecheck` 通过
5. `pnpm --filter @nuanyi/api build` 通过
6. `git diff --check` 通过

## 风险与边界

1. 当前仅做小程序站内消息，不做平台/企业通知中心，不做微信订阅、短信、邮件、推送。
2. 当前仓储为 dev/in-memory，不持久化，不做 Prisma 大迁移。
3. “企业查看简历”当前先用 dev seed 支撑演示口径，未补真实查看动作埋点。
4. 面试邀请/取消/结果写入口已补到 service，但本轮未把这几条作为稳定 contract 验收项；后续若前端要强依赖，再单独补一刀收紧。

## 服务与运行

1. 本轮改动触达 API runtime controller/module/service，合入后按协议应重启 API 3001。
2. 本轮未起服务做 `/api/v1/health`，已完成 contract/typecheck/build 级验证。
