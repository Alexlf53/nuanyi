# 小程序面试中心确认闭环收口

更新日期：2026-07-09
分支：`feat/mp-interview-center-confirmation-closeout-20260709`

## 1. 主题

- 主题：`复用记录页和面试详情，做 5 组展示 + 接受/拒绝真实回流`
- 目标：围绕残障用户面试主链路，把面试列表分组、详情字段展示、待确认接受/拒绝动作和状态回流收顺。

## 2. 改动点

1. 记录页面试 tab 改成 5 组展示：
   - `apps/mp/src/pages/records/index.vue`
   - 按待确认 / 待面试 / 通过 / 未通过 / 异常分组现有面试记录；异常包含已拒绝 / 已取消 / 已超时。
2. 面试详情确认动作回流文案收正：
   - `apps/mp/src/pages/applications/detail.vue`
   - 接受后明确同步为待面试；拒绝后明确同步为已拒绝，不再写成异常。
3. 面试详情失败态停留当前页：
   - `apps/mp/src/pages/applications/detail.vue`
   - 接受/拒绝失败后保留当前详情字段，页面内展示中文错误和“重试刷新”，不伪造成功、不跳走。
4. “我的”页补现有入口引导：
   - `apps/mp/src/pages/profile/index.vue`
   - 不新造一级菜单，直接引导用户去记录页的“面试”分组查看待确认、待面试和结果状态。
5. 结果态只读提示收正：
   - `apps/mp/src/components/applications/ApplicationInterviewSection.vue`
   - 通过、未通过、已拒绝、已取消、已超时都只保留结果记录提示，不误导用户还能继续操作。
6. 继续复用现有真实 API：
   - `apps/mp/src/adapters/interview-adapter.ts`
   - 接受/拒绝仍走 `/api/v1/miniapp/interviews/:id/actions/accept|reject`，失败只提示中文，不伪造成功。

## 3. 边界与缺口

1. 本轮未改 API / shared-kernel / 企业端 / 平台端。
2. 小程序消息通知本轮未扩；面试入口仍走记录页和投递详情，不新造消息系统。
3. 当前没有单独新增“面试中心”页面，直接复用记录页面试 tab 完成验收主链路。

## 4. 验证

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

结果：通过；`build` 仍有既有 Sass legacy warning，非本轮阻断。
