# MP-F04-STATION-MESSAGE-E2E-CLOSEOUT-02

日期：2026-07-10
负责人：小邓（小程序）

## 本轮改动

1. 小程序消息已读链路改为直接接回完整消息视图模型，不再只更新 `items` 丢失 `unreadCount`。
2. `messages / profile / records / jobs` 四个消费页统一在单条已读、全部已读后整包刷新消息状态，保证未读角标和消息列表一致。
3. 源码边界脚本新增校验：消息已读动作必须返回完整持久化读回状态，防止后续回退成只刷列表不刷未读数。

## 验证

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-message-durable-readback-source.ts
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
curl -I http://127.0.0.1:4328/
curl -I http://127.0.0.1:4328/#/pages/messages/index
curl --connect-timeout 3 -s http://127.0.0.1:3001/api/v1/health
curl --connect-timeout 3 -s -H 'x-miniapp-session-user-id: user-demo-1' http://127.0.0.1:3001/api/v1/miniapp/messages
curl --connect-timeout 3 -s -X POST -H 'x-miniapp-session-user-id: user-demo-1' http://127.0.0.1:3001/api/v1/miniapp/messages/message-seed-1/read
curl --connect-timeout 3 -s -H 'x-miniapp-session-user-id: user-demo-1' http://127.0.0.1:3001/api/v1/miniapp/messages/unread-count
curl --connect-timeout 3 -s -X POST -H 'x-miniapp-session-user-id: user-demo-1' http://127.0.0.1:3001/api/v1/miniapp/messages/read-all
curl --connect-timeout 3 -s -H 'x-miniapp-session-user-id: user-demo-1' http://127.0.0.1:3001/api/v1/miniapp/messages/unread-count
```

结果：

1. 源码边界检查、typecheck、H5 build、diff check 通过。
2. H5 静态验收地址 `http://127.0.0.1:4328/#/pages/messages/index` 返回 HTTP 200。
3. 现有 API `http://127.0.0.1:3001` 可完成消息列表读取、单条已读、全部已读与未读数变化：`2 -> 1 -> 0`。

## 持久化阻断证据

1. 主仓现有 `3001` 与占用中的 `4314` health 都显示 `resumeLead.persistence.details.databaseUrlConfigured=false`、`readProvider=memory`、`writeProvider=memory`，不是 Prisma 持久化模式。
2. 尝试以 `DATABASE_URL=postgresql://nuanyi:nuanyi_dev_password@127.0.0.1:5432/nuanyi_mvp PORT=4313 pnpm --filter @nuanyi/api start:dev` 启动隔离 API，Nest 在 `PrismaService.onModuleInit` 报 `PrismaClientInitializationError: Can't reach database server at 127.0.0.1:5432 (P1001)`，本机当前无可用持久化库。
3. 因此本轮无法在本机完成“API 重启后仍能读回”的最终持久化验收，只能先完成小程序侧缺口修复与非持久化替代验证。

## 服务地址

1. H5 静态验收：`http://127.0.0.1:4328/#/pages/messages/index`
2. 现有 API 替代验收：`http://127.0.0.1:3001/api/v1/miniapp/messages`
3. 持久化 API 启动尝试：`http://127.0.0.1:4313`（被 `P1001` 阻断，未成功启动）

## 风险 / 下一步

1. 要关闭 F04 持久化真链路验收，需先提供可连通的 PostgreSQL `DATABASE_URL`，再重跑 `4313` 端口 API、创建/读取真实消息并验证重启后仍可读回。
2. 本轮只修小程序消息已读后的未读数丢失问题，不改 API、DTO、消息跳转和业务状态机。

## Git

分支：`chore/mp-station-message-e2e-closeout`
状态：本轮改动仅限小程序消息读回链路与 mp handoff；最终提交号见会话回报
