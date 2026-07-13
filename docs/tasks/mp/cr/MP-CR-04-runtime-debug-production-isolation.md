# MP-CR-04 Runtime Debug Production Isolation

## 目标

运行态调试面板只服务开发验收。生产构建不能由 `runtimeMock=1` 等 URL 参数展示调试控件或篡改运行态。

## 只读范围

1. `apps/mp/src/composables/useRuntimeMock.ts`
2. `apps/mp/src/components/RuntimeMockPanel.vue`
3. 职位、投递记录、消息三页的最小调用点
4. 本任务新增的最小验证

不要读取或修改投递、消息、认证、简历、职位 API adapter 与其他 CR 正文。

## 实施范围

1. 将调试面板可见性收敛到明确开发构建开关，禁止由生产 URL 参数单独启用。
2. 保持职位、记录、消息的正式 loading/empty/error 展示和重试行为不变。
3. 仅调整共享 composable、必要组件或三页调用点；不改业务数据源。

## 验收

1. 生产构建即使 URL 含 `runtimeMock=1` 也不渲染 `RuntimeMockPanel`。
2. 开发构建只有在明确环境开关下才可显示面板；URL 参数最多作为开发态辅助条件。
3. 三个页面的正式运行态仍能显示 loading、empty、error。
4. 不新增生产可触发的 mock 数据路径。

## 最小验证

```bash
<本轮生产隔离目标验证>
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

## 收尾

更新本轮 MP handoff 与 `task-handoff.md`，记录开发开关名、生产验证和 git clean 状态。完成后停在当前任务，等待组长 CR。
