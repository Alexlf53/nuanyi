# 小程序站内消息 API contract 对齐

更新日期：2026-07-09
分支：`feat/mp-file-upload-foundation-seam-20260709`

## 1. 主题

- 主题：`站内消息 adapter 切到 /api/v1/miniapp/messages`

## 2. 完成点

1. 消息 adapter 改为消费：
   - `GET /api/v1/miniapp/messages`
   - `GET /api/v1/miniapp/messages/unread-count`
   - `POST /api/v1/miniapp/messages/:messageId/read`
   - `POST /api/v1/miniapp/messages/read-all`
2. DTO `type` 映射到前端分类：
   - `delivery_progress -> 投递进度`
   - `interview -> 面试通知`
   - `system -> 系统通知`
3. `relatedType/relatedId` 继续映射到现有投递详情跳转；找不到对象时保留中文提示。

## 3. fallback 口径

1. API 不可用时保留现有本地消息内容继续查看。
2. 不伪造接口成功；只在本地维持当前已读状态。

## 4. 验证

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```
