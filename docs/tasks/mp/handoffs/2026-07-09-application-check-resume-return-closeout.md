# 小程序投递前校验回跳简历编辑闭环

更新日期：2026-07-09
分支：`docs/mp-standard-job-code-display-audit-20260708`

## 1. 主题

- 主题：`从投递前缺项跳进简历编辑，保存后能直接回投递校验`
- 目标：用户在投递前校验页点缺项 -> 进入对应简历分段 -> 保存 -> 回到投递前校验页时 readiness 更新，不再要求用户自己重新找入口。

## 2. 回跳闭环

1. 投递前校验页缺项入口带来源参数：
   - `apps/mp/src/pages/applications/check.vue`
   - 跳转到 `/pages/resume/edit?section=...&returnTo=application-check&jobId=...`。
2. 简历编辑页保存成功后提供“回到投递校验”：
   - `apps/mp/src/pages/resume/edit.vue`
   - 如果来源是 `application-check`，保存成功后的次按钮改成“回到投递校验”；普通从简历首页进入时仍然是“回到简历首页”。
3. 回到投递校验页会重新加载 readiness：
   - 继续复用现有 `loadApplicationCheckData`，不重写简历表单和 readiness 逻辑。

## 3. 边界与缺口

1. 本轮未改 API / shared-kernel / 企业端 / 平台端 / 官网。
2. 附件仍只展示 metadata，不伪造下载。
3. 个人优势仍缺独立保存字段，本轮不扩契约。

## 4. 验证

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

结果：通过；`build` 仍有既有 Sass legacy warning，非本轮阻断。
