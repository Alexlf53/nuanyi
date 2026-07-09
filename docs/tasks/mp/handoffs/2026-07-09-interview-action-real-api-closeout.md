# 小程序面试确认动作切真实 API 收口

更新日期：2026-07-09
分支：`docs/mp-standard-job-code-display-audit-20260708`

## 1. 主题

- 主题：`面试接受/拒绝以真实 API 为主路径`
- 目标：确认小程序面试详情、投递记录、消息页的接受/拒绝动作优先走真实 API，并继续把结果回流成统一 5-tab 口径。

## 2. 真实 API 对接点

1. `apps/mp/src/adapters/miniapp-interview-api.ts`
   - 接受：`POST /api/v1/miniapp/interviews/:id/actions/accept`
   - 拒绝：`POST /api/v1/miniapp/interviews/:id/actions/reject`
2. `apps/mp/src/adapters/interview-adapter.ts`
   - 动作成功后继续拉 `fetchMiniappInterviewDetail`，再写回共享记录 store。
   - 未连接 API 数据源时，提示改成“当前环境未连接面试服务”，不再像功能未开发。
3. `apps/mp/src/adapters/message-adapter.ts`
   - 未连接 API 数据源时，提示改成“切到 API 数据源后会同步真实面试通知”，明确真实 API 是主路径。

## 3. 边界

1. 本轮未改 API / shared-kernel / 企业端 / 平台端 / 官网。
2. 本轮不做改期、VIP、通知扩展。
3. 动作成功后的统一口径仍依赖真实 API 返回 interview detail，前端不自造状态推进。

## 4. 验证

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

结果：通过；`build` 仍有既有 Sass legacy warning，非本轮阻断。
