# 2026-07-09 ENTERPRISE-CANDIDATE-SEARCH-ENTRY-CLOSEOUT-01

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-jobs-new-feedback-pass-20260709` 完成“企业端人才搜索简历查看入口首轮”。

本轮主题：给企业端补一个 P0 可用的人才搜索入口

本轮实际改动：

1. 新增 `/candidates` 最小入口和菜单入口，先复用现有企业端导航与页面壳，不扩新权限模型。
2. 列表场景继续脱敏展示手机号；进入详情后展示完整手机号。
3. 附件简历有 URL 就直接下载，没有 URL 只显示“等待 API 下载地址”，不伪造下载。
4. 详情结构复用了现有简历详情分段样式，不重造大模块。
5. CR 修复：移除 mock candidate 的假附件下载 URL，人才搜索场景无真实 URL 时统一显示“等待 API 下载地址”并禁用按钮。

验证与结果：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`
2. `pnpm --filter @nuanyi/enterprise-web build`
3. `git diff --check`

API 仍缺什么：

1. 当前仓库里还没有稳定的人才搜索列表/详情 DTO 与下载地址契约，本轮先用企业端 mock seam 落 P0 入口。
2. 查看次数 / VIP / 收费能力本轮不做，后续如接入必须由 API/产品一并补齐。
