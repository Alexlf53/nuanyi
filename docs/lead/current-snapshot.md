# 老梁当前上下文快照

更新日期：2026-07-01

用途：组长线程恢复上下文时优先读本文件。这里只放当前有效事实、风险和下一步；历史流水看 git log、各端 handoff 或 `docs/lead/engineering-dashboard.md` 的历史段落。

## 1. 硬规则

1. 禁止批量删除文件或目录，禁止 `rm -rf` 等批量删除命令。
2. 不直接在业务开发中改 `main`；组长只在本地主集成 `main` 做受控 merge、验证和服务重启。
3. 涉及共享状态、权限、DTO、日志、流程、字段字典，必须先走公共底座判断。
4. 任何端声明完成前，必须先更新自己的 `docs/tasks/*/task-handoff.md`。
5. 端内改了运行时代码、路由、样式、adapter、代理、构建配置或会影响当前验收的页面/API，完成前必须重启或明确确认对应服务已重启到当前 worktree，并在 handoff 写清服务地址、HTTP 200/health、依赖 API 状态。只写 `curl 200` 不等于已重启。
6. 用户验收只看主集成服务；子 worktree 只交 commit、handoff 和验证结果。

## 2. 当前主集成

1. 主仓路径：`/Users/hada6/Desktop/工作/暖益/MVP`。
2. 当前本地分支：`main`。
3. 当前最新本地合并：`aad6ecd merge: define resume field dictionary sync rule`。
4. 本地 `main` 已合入 API 简历字段字典同步规则：`fdd568c docs(api): define resume field dictionary sync rule`。
5. 合入后验证已通过：
   - `pnpm --filter @nuanyi/shared-kernel typecheck`
   - `pnpm --filter @nuanyi/shared-kernel lint`
   - `pnpm --filter @nuanyi/shared-kernel build`
   - `pnpm --filter @nuanyi/api test`
   - `pnpm --filter @nuanyi/api typecheck`
   - `pnpm --filter @nuanyi/api lint`
   - `pnpm --filter @nuanyi/api build`
   - `git diff --check`
6. 当前 `main` ahead `origin/main`，推送状态以 `git status --short --branch` 为准。

## 3. 长期工位

| 角色 | 线程 ID | cwd | 当前有效状态 |
| --- | --- | --- | --- |
| 小习 API | `019f1cdc-afe1-72b3-b0d1-0bbfebb03cac` | `/Users/hada6/.codex/worktrees/8cb4/MVP` | 字段字典同步规则 `fdd568c` 已进本地 `main`；后续 API 任务继续在此 cwd 内切新分支。 |
| 小蒋 企业端 | `019f1cf0-64f2-7372-bbf9-1fa55134a429` | `/Users/hada6/.codex/worktrees/dcf0/MVP` | Tabs 统一提交 `ec9b9d6` 已完成但尚未集成；因首次完成未明确重启服务，已补派 handoff 服务重启门禁记录。 |
| 小毛 平台端 | `019f1ce4-b308-79d0-93c1-93fc57844c6b` | `/Users/hada6/.codex/worktrees/d9da/MVP` | 时间筛选提交 `e4fb147` 已完成；Tabs 统一任务已派，待回收结果。 |
| 小邓 小程序 | `019f1ce4-f224-7732-8032-6c25adce874c` | `/Users/hada6/.codex/worktrees/44ee/MVP` | 当前 `main` 小程序仍是骨架阻断；`159caf1` / `c6d5f81` handoff 已在 `main`；旧完整小程序预览基线 `a516969` 不适合直接合入当前 `main`。 |

旧错 cwd 线程只读，不跨目录写，不整分支合并。

## 4. 当前业务口径

1. 简历匹配状态只跟进到是否邀约面试；邀约后的待确认、已接受、未接受、待面试、已完成、面试通过、暂未通过等属于面试状态。
2. 平台投递线索池 MVP 主状态固定为：待分配、待跟进、跟进中、已完单。完单原因单独存储，后续再拼接展示为“已完单-xxx”。
3. 小程序和企业端不展示、不驱动平台线索池状态；它们只展示自身投递、简历匹配和面试进展。
4. 企业入驻/认证：平台审核和第三方认证都由代码开关控制；MVP 默认关闭第三方认证；企业入驻主流程去掉风控复核。
5. 职位状态保留 `offline/已下架`，它不同于审核通过但未上架；已下架未编辑可再次上架，编辑后才重新审核。
6. 低优任务：职位审核通过后企业只改薪资、无障碍标签时，后续可考虑免重新审核。

## 5. 字段字典和组件化

1. 简历最高学历源头已进入 shared-kernel：
   `初中及以下`、`中专/中技`、`高中`、`大专`、`本科`、`硕士`、`博士`。
2. 简历工作年限源头已进入 shared-kernel：
   `应届生`、`1年以内`、`1-3年`、`3-5年`、`5-10年`、`10年以上`。
3. `全部` 只能是空 query/清空选择/UI 占位；`不限` 不属于求职者简历学历或工作年限枚举。
4. 字段字典同步协议路径：`docs/lead/field-dictionary-sync-protocol.md`。
5. 组件化明日任务池：审核中心通用壳、字段字典/枚举选项源、Web 筛选区、Web Tabs、状态展示组件。相关路线文档曾在组长文档分支记录，若当前 `main` 不存在 `docs/lead/componentization-roadmap.md`，以本快照和派工内容为准。

## 6. 当前待回收 / 下一步

1. 回收小蒋服务重启门禁补充提交，确认企业端 handoff 已写清“初次完成未重启、追问后已重启、后续硬规则”。
2. 回收小毛平台端 Tabs 统一任务，检查是否更新 admin handoff、是否重启/探活服务、是否有统计缺口。
3. 企业端 `ec9b9d6` 和平台端 Tabs 提交回收后，再统一做本地 `main` 集成和前端验证。
4. 明天再抽组件化，不在今晚强行做跨端 UI 包。
5. 小程序简历功能继续前，必须先解决当前 `main` 小程序工程基线阻断，不能 cherry-pick 旧完整工程切片。

## 7. 恢复阅读顺序

组长新会话优先读：

1. `AGENTS.md`
2. `docs/lead/current-snapshot.md`
3. `docs/lead/handoff-protocol.md`
4. 四端 handoff 顶部摘要

只有需要追溯历史时，再读完整 `docs/lead/engineering-dashboard.md`。
