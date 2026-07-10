# MP-E06-PLATFORM-OVERRIDE-READBACK-01

- 日期：2026-07-10
- 负责人：小邓（小程序）

## 本轮改动

1. 小程序接入 `GET /api/v1/miniapp/applications` 与 `GET /api/v1/miniapp/applications/:applicationId`：
   - 列表同步时补取详情，读回 `statusHistory` 的最新状态、来源、备注和更新时间。
   - 投递详情先同步 application detail，再合并面试记录。
2. 投递记录 store 新增 application API 记录层：
   - API 投递记录优先于本地创建记录和 fixture。
   - 面试记录仍可覆盖同一 application 的面试展示，保持面试中心分组口径。
3. 投递/面试列表卡片展示来源、最新说明和更新时间；平台来源统一展示为“平台客服”。
4. application 状态文案复用 `@nuanyi/shared-kernel` 的 `applicationStatusMeta`；历史 `platform_following` 在小程序侧显示为“进度同步中”，不展示平台线索内部状态。
5. 面试状态历史按最新时间排序，避免平台客服或企业最新反馈被旧节点覆盖。

## 验证

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

## 风险 / 缺口

1. 最新 main 基线缺少 `docs/tasks/mp/current-task.json`，本轮按派工消息中的 `MP-E06-PLATFORM-OVERRIDE-READBACK-01` 执行。
2. 小程序只读回 API 已写入的投递状态、面试状态和消息；不本地生成平台客服消息或状态。
3. `GET /api/v1/miniapp/applications` 列表 DTO 当前不含来源/备注，本轮通过逐条读取 detail 获取 `statusHistory`；后续 API 若把最新来源摘要加到 list，可减少详情请求。
4. 本轮只改小程序，不改 API、shared-kernel、企业端或平台端。

## 重启 / 探活

1. 本轮包含小程序 runtime adapter 和列表展示改动，已执行小程序 typecheck/build。
2. 未启动 dev server；继续沿现有小程序预览链路验收。
