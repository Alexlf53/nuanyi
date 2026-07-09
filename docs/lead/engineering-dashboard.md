# 暖益工程组长控制台

更新日期：2026-07-09

上下文优化说明：组长线程恢复时优先读取 `docs/lead/current-snapshot.md`。本文件保留历史状态、旧 worktree 台账和较长上下文，用于追溯，不再作为默认全文灌入上下文。

## 1. 最小阅读包

组长会话先读：

1. `AGENTS.md`
2. `docs/lead/current-snapshot.md`
3. `docs/lead/handoff-protocol.md`
4. 四端 handoff 顶部摘要：`docs/tasks/enterprise-web/task-handoff.md`、`docs/tasks/admin-web/task-handoff.md`、`docs/tasks/api/task-handoff.md`、`docs/tasks/mp/task-handoff.md`

需要追溯旧决策、旧 worktree 或已完成流水时，再补读本文件后续段落。

按任务补读：

| 场景 | 补读 |
| --- | --- |
| 共享状态、权限、DTO、日志、流程 | `docs/architecture/public-foundation.md`、`docs/checklists/public-foundation-adoption.md`、`docs/prd/2026-06-26-业务对象字段字典.md` |
| 企业端 / 平台端页面 | 对应 PRD、`docs/prd/2026-06-26-三端页面字段清单.md`、`docs/lead/web-admin-ui-quality-gate.md` |
| API / Prisma / NestJS | 技术方案、任务拆解、`packages/shared-kernel/README.md` |
| 反复出现的问题 | `docs/lead/development-issue-playbook.md` |

## 2. 团队与线程

| 工作流 | 称呼 | 线程 ID | 主目录 | 当前重点 |
| --- | --- | --- | --- | --- |
| 组长 | 老梁 | 当前线程 | 全仓 | 总控、巡检、派工、集成。 |
| 企业端 | 小蒋 | `019f1cf0-64f2-7372-bbf9-1fa55134a429` | `apps/enterprise-web` | 线程 `idle`；人才搜索 API-first adapter 与字段映射修复已合入主仓 `248a1a02`、`b5697c3a`；可继续做真实 API 联调与体验收口。 |
| 平台端 | 小毛 | `019f1ce4-b308-79d0-93c1-93fc57844c6b` | `apps/admin-web` | 线程 `idle`；`ADMIN-SOURCE-GUARD-VERIFY-SLIM-08` 已明确跳过，stop line 固化；本轮收紧结束。 |
| API 侧 | 小习 | `019f1cdc-afe1-72b3-b0d1-0bbfebb03cac` | `apps/api` | 线程 `idle`；企业人才搜索 read seam 已合入主仓 `ad861b8e`；当前工位 patch 与 main 等价，无需重复合，可继续做平台候选人池 admin read seam。 |
| 小程序端 | 小邓 | `019f1ce4-f224-7732-8032-6c25adce874c` | `apps/mp` | 线程 `idle`；`MP-APPLICATION-CREATE-FAILURE-GUARD-SLIM-07` 已明确跳过，docs closeout 已足够；本轮收紧结束。 |

2026-07-09 当前巡检：

| 负责人 | 当前结果 | 处理 |
| --- | --- | --- |
| 小习 | `b1a92509 feat: add enterprise candidate read seam` 已完成且 clean。 | 已 cherry-pick 合入主仓 `ad861b8e`；验证 enterprise candidate contract、API typecheck/build 通过。 |
| 小蒋 | `2e3dc1fb feat: add enterprise candidate api seam` 已完成但 CR 发现字段映射与 API DTO 不一致。 | 暂不合 main；已打回修 `candidateName/maskedMobile`、详情数组/object 映射。 |
| 小毛 | 无新提交。 | 上轮候选人池页面壳已合。 |
| 小邓 | 无新提交。 | 上轮简历分段保存已合。 |

本轮合后主仓：

1. `git diff --check` 通过。
2. 仍有三份既有 PRD 未提交改动，组长未触碰。
3. 等企业端字段映射 CR 修复后再合，不合半成品。

2026-07-09 企业人才搜索 API adapter CR 修复合入：

| 负责人 | 当前结果 | 处理 |
| --- | --- | --- |
| 小蒋 | `2e3dc1fb feat: add enterprise candidate api seam` + `330237c7 fix: align candidate api field mapping` 已完成且 clean。 | 已 cherry-pick 合入主仓 `248a1a02`、`b5697c3a`；验证 enterprise-web typecheck/build 与 `git diff --check` 通过。 |
| 小习 | 当前工位 `b1a92509` 等 patch 与 main 已有等价提交。 | `git cherry -v main HEAD` 均为 `-`，不重复合并。 |

本轮合后主仓：

1. 企业端 `/candidates` 已接 API-first seam，mapper 对齐 API 字段 `candidateName/maskedMobile/certificationStatus`，详情数组/object 已转成页面 string。
2. API 企业人才搜索 read seam 已在主仓，下一步可做平台候选人池 admin read seam。
3. 仍有三份既有 PRD 未提交改动，组长未触碰。

2026-07-09 候选人 read seam 巡检：

| 负责人 | 当前结果 | 处理 |
| --- | --- | --- |
| 小邓 | `510a1ba9 fix: smooth mp resume segment save flow` 已完成且 clean。 | 已 cherry-pick 合入主仓 `17f34638`；验证 mp typecheck/build 通过。 |
| 小毛 | `46896960 feat: add admin candidates page shell` 已完成且 clean。 | 已 cherry-pick 合入主仓 `2d566e52`；验证 admin-web typecheck/build 通过。 |
| 小习 | API 企业人才搜索 read seam 仍在 active 收尾。 | 暂不合半成品，等最终 commit 和 clean 状态。 |

本轮合后主仓：

1. `git diff --check` 通过。
2. 仍有三份既有 PRD 未提交改动，组长未触碰。
3. 下一步等 API 完成后再合；企业端 adapter 包视 API 合入后再巡检。

2026-07-09 人才搜索与简历编辑巡检：

| 负责人 | 当前结果 | 处理 |
| --- | --- | --- |
| 小习 | `5c45d7f5 test: harden admin interview runtime smoke` 已完成且 clean。 | 已 cherry-pick 合入主仓 `e640ac75`；验证 admin interview contract、API typecheck/build 通过。 |
| 小毛 | `93fa0e74 feat: switch admin interviews to real api` 已完成且 clean。 | 已 cherry-pick 合入主仓 `b1800cb2`；验证 admin-web typecheck/build 通过。 |
| 小邓 | `fc59aca5 feat: align mp resume readiness flow` 已完成且 clean。 | 已 cherry-pick 合入主仓 `5830ecdc`；验证 mp typecheck/build 通过。 |
| 小蒋 | `67ad64c4 feat: add enterprise candidate search entry` + `f46a27cf fix: remove fake candidate resume download` 已完成且 clean。 | 已 cherry-pick 合入主仓 `664f2cc8`、`774ea97c`；验证 enterprise-web typecheck/build 通过。 |

本轮合后主仓：

1. `git diff --check` 通过。
2. 仍有三份既有 PRD 未提交改动，组长未触碰。
3. 下一步主线转向人才搜索真实 API seam、平台人才池/线索联动、小程序简历分段保存继续收口。

2026-07-09 面试主链与简历 readiness 巡检：

| 负责人 | 当前结果 | 处理 |
| --- | --- | --- |
| 小毛 | `7194412d feat: tighten admin interview detail followup flow` 已完成且 clean。 | 已 cherry-pick 合入主仓 `82615a1b`；验证 `admin-web typecheck/build` 通过。 |
| 小蒋 | `ccb55c23 feat: wire enterprise interview mainline mock flow` 已完成且 clean。 | 已 cherry-pick 合入主仓 `063c1bd5`；验证 `enterprise-web typecheck/build` 通过。 |
| 小邓 | `08f3c610 feat: sync mp interview action status` 已完成且 clean。 | 已 cherry-pick 合入主仓 `81d376e4`；验证 `mp typecheck/build` 通过。 |
| 小习 | `cbb9bca9 feat: close out interview mainline actions` 已完成且 clean。 | 已 cherry-pick 合入主仓 `80022679`；另补合启动修复 `11f4fc1b`；验证 `api target contract/typecheck/build/health` 通过。 |

本轮合后主仓：

1. `git diff --check` 通过。
2. 仍有三份既有 PRD 未提交改动，组长未触碰。
3. 下一轮派工不再拆 guard/docs 小包，继续围绕完整 MVP 链路推进。

2026-07-09 面试真实 API 收口再合入：

| 负责人 | 当前结果 | 处理 |
| --- | --- | --- |
| 小习 | `bb868245 test: add interview e2e smoke contract` 已完成且 clean。 | 已 cherry-pick 合入主仓 `93493c4d`；验证 API 目标合同/typecheck/build/health 通过。 |
| 小蒋 | `2814e4fe feat: align enterprise interview result api mainline` 已完成且 clean。 | 已 cherry-pick 合入主仓 `0704989f`；验证 enterprise-web typecheck/build 通过。 |
| 小邓 | `c8f9cbca docs: clarify mp interview api path` 已完成且 clean。 | 已 cherry-pick 合入主仓 `097bcb6f`；验证 mp typecheck/build 通过。 |
| 小毛 | `625f3293 docs: record admin interview api stop line` 已完成且 clean。 | 已 cherry-pick 合入主仓 `e2995346`；验证 admin-web typecheck/build 通过。 |

结论：面试主链路 API/企业/小程序可继续沿真实动作推进；平台端不要再硬接企业端或小程序端接口，后续若要真实平台处理面试，先补 API admin interview aggregation/read/write seam。

2026-07-09 admin interview seam 合入：

| 负责人 | 当前结果 | 处理 |
| --- | --- | --- |
| 小习 | `d8944653 feat: add admin interview aggregation seam` 已完成且 clean。 | 已 cherry-pick 合入主仓 `acdf2eae`；验证 admin interview contract、API typecheck/build、health 通过。 |
| 小毛 | `c939c2aa feat: prewire admin interview api adapter` 已完成且 clean。 | 已 cherry-pick 合入主仓 `7a87a48b`；验证 admin-web typecheck/build 通过。 |
| 小蒋 | `1f949eb5 docs: record enterprise interview real readback boundary` 已完成且 clean。 | 已 cherry-pick 合入主仓 `95308733`；验证 enterprise-web typecheck/build 通过。 |
| 小邓 | `cb6f9072 fix: stabilize mp interview detail flow` 已完成且 clean。 | 已 cherry-pick 合入主仓 `16a7eb0a`；验证 mp typecheck/build 通过。 |

下一步：平台端应切真实 admin interview API；API 侧补 smoke/错误形态；企业和小程序面试链路暂收，转下一个 MVP 主模块。

2026-07-08 收紧任务最终收尾：

| 负责人 | 最终收口 | 结论 |
| --- | --- | --- |
| 小蒋 | `ENTERPRISE-STANDARD-JOB-CATALOG-DOCS-CLOSEOUT-07` | 已合入 `d7e2ab95`：标准岗位 catalog 当前只辅助 `title`，搜索/清空/空结果态文案已收清；下一步明确停在 API/DTO。 |
| 小习 | `API-MINIAPP-APPLICATION-ERROR-CODE-STOP-LINE-07` | 已合入 `5a671bd6`：miniapp application create 的 error seam 先停在当前边界，不继续扩到其他 resume-lead 子流程。 |
| 小邓 | `MP-APPLICATION-CREATE-FAILURE-GUARD-SLIM-07` | 已明确跳过：剩余两条失败标题相关断言覆盖面不完全等价，再删会让 guard 变窄。 |
| 小毛 | `ADMIN-SOURCE-GUARD-VERIFY-SLIM-08` | 已明确跳过：`verify-source-guards.mjs` 已是最薄 runner，没有安全可删的重复路径收集/断言。 |

本轮最终状态：

1. 企业端、API 两个 docs 尾包已受控合入主仓。
2. 小程序、平台端都进入“明确跳过”的 stop line，不再继续派活。
3. 这波收紧任务整体结束，后续不再建议继续拆同类瘦身包。
4. 当前主仓 `main...origin/main [ahead 54]`，未 push。

2026-07-08 四端尾声收口再合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小蒋 | `ENTERPRISE-STANDARD-JOB-CATALOG-CLEAR-COPY-06` | 已合入 `1fd8246f`：清空标准岗位选择附近的辅助提示继续强调“只清空选择，不改当前标题”。 |
| 小习 | `API-MINIAPP-APPLICATION-ERROR-CODE-TEST-SLIM-06` | 已合入 `5d842a69`：删掉 create error preflight 里一处重复的 `throw error;` 断言，把 fallback 证据保留在 source guard 单点。 |
| 小邓 | `MP-APPLICATION-CREATE-FAILURE-DOCS-CLOSEOUT-06` | 已合入 `be9757d1`：docs-only 收口当前失败 UX 已覆盖失败标题、安全中文、submitting 释放、可重试、toast 不误带成功词。 |
| 小毛 | `ADMIN-SOURCE-GUARD-VERIFY-SLIM-08` | 已明确跳过：runner 已是最薄执行器，没有安全可删的重复路径收集/断言；保持 stop line 不动。 |

本批合后验证：

1. 企业端：工位已跑 `verify-company-job-publish-final.mjs`、`verify-job-publish-page-auth-address-ux.mjs`、`pnpm --filter @nuanyi/enterprise-web lint`、`build`，并重启 3002 验到 `http://127.0.0.1:3002/jobs/new` HTTP 200。
2. API：工位已跑 `miniapp-application-error-code-preflight.test.ts`、`miniapp-application-http-error-shape-contract.test.ts`、`field-dictionary-source-guard.test.ts`、`pnpm --filter @nuanyi/api test/typecheck/lint/build`、`git diff --check`，均通过。
3. 小程序：工位 docs-only，自检 `git diff --check` 通过，worktree clean；沿用上一包预览目录时间 `2026-07-08 15:36:35 CST`。
4. 平台端：本轮跳过，不改代码。
5. 组长主仓受控合入后，当前 `main...origin/main [ahead 50]`，未 push。

本批风险口径：

1. 平台端 source guard 外迁主线已到明确 stop line，继续做很容易为了瘦身而瘦身。
2. 企业端只剩 docs closeout；真正的标准岗位编码入 payload 仍是后续 API/DTO 范围。
3. API、小程序都进入尾声，剩余只适合再做 docs stop-line 或 1 处极小重复断言减法。

2026-07-08 四端收紧续包再合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小蒋 | `ENTERPRISE-STANDARD-JOB-CATALOG-SEARCH-PLACEHOLDER-05` | 已合入 `7f56c855`：标准岗位搜索 placeholder 收紧为“可搜也可手填标题”，继续保持 catalog 仅辅助填写 `title`。 |
| 小习 | `API-MINIAPP-APPLICATION-ERROR-CODE-CLOSEOUT-DOCS-05` | 已合入 `51ef68a1`：docs-only 收口 miniapp application create 当前 stop line，明确“已知 code 映射 + 未知 error 透传”就是当前边界。 |
| 小邓 | `MP-APPLICATION-CREATE-FAILURE-TOAST-COPY-05` | 已合入 `f63879be`：补 1 条 guard，锁住投递失败 toast 不得出现“投递成功/已投递”类成功词。 |
| 小毛 | `ADMIN-SOURCE-GUARD-SAFE-MOVE-CANDIDATE-06` | 已合入 `3836a702`：docs-only 记录 source guard 外迁 stop line，明确剩余候选已不够“白”，不要为了迁而迁。 |

本批合后验证：

1. 企业端：工位已跑 `verify-company-job-publish-final.mjs`、`verify-job-publish-page-auth-address-ux.mjs`、`pnpm --filter @nuanyi/enterprise-web lint`、`build`，并重启 3002 验到 `http://127.0.0.1:3002/jobs/new` HTTP 200。
2. API：工位 docs-only，自检 `git diff --check`、`git status --short --branch` clean。
3. 小程序：工位已跑 `verify-miniapp-application-api-source.ts`、`verify-miniapp-application-record-source.ts`、`pnpm --filter @nuanyi/mp typecheck/lint/build/build:mp-weixin`、`git diff --check`，均通过，预览目录时间 `2026-07-08 15:36:35 CST`。
4. 平台端：工位 docs-only，自检 `git diff --check`、`git status --short --branch` clean。
5. 组长主仓受控合入四个分支后，当前 `main...origin/main [ahead 44]`，未 push。

本批风险口径：

1. API、平台端两包都是 docs-only，小程序是一条 guard，三者都不要求额外重启运行态。
2. 企业端仍在文案/提示收口阶段，没有把标准岗位编码真正推进到 API/DTO。
3. 平台端已经明确 stop line，后续若继续外迁 guard，风险会明显上升，不该强推。

2026-07-08 四端继续收口受控合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小蒋 | `ENTERPRISE-STANDARD-JOB-CATALOG-EMPTY-STATE-COPY-04` | 已合入 `17be5bbd`：标准岗位空结果态文案明确“可继续手动填写职位标题”，继续保持 catalog 仅辅助填写 `title`。 |
| 小习 | `API-MINIAPP-APPLICATION-DOMAIN-ERROR-CODE-RUNTIME-GUARD-04` | 已合入 `5189278b`：补最小 source guard/contract 证据，锁住 mapper 对已知 domain code 做映射、未知错误继续 `throw error;`；不改 runtime。 |
| 小邓 | `MP-APPLICATION-CREATE-FAILURE-COPY-GUARD-04` | 已合入 `0acbc6ab`：补 1 条 guard，锁住 `createMiniappApplication()` 的失败标题必须保持 `投递失败`；不改 runtime。 |
| 小毛 | `ADMIN-SOURCE-GUARD-SAFE-MOVE-CANDIDATE-05` | 已合入 `bdfe6b90`：安全迁出 `company-onboarding-demo-checklist.typecheck.ts` 到 `scripts/source-guards`，不改 runtime。 |

本批合后验证：

1. 企业端：工位已跑 `verify-company-job-publish-final.mjs`、`verify-job-publish-page-auth-address-ux.mjs`、`pnpm --filter @nuanyi/enterprise-web lint`、`build`，并重启 3002 验到 `http://127.0.0.1:3002/jobs/new` HTTP 200。
2. API：工位已跑 `miniapp-application-error-code-preflight.test.ts`、`miniapp-application-http-error-shape-contract.test.ts`、`field-dictionary-source-guard.test.ts`、`pnpm --filter @nuanyi/api test/typecheck/lint/build`、`git diff --check`，均通过。
3. 小程序：工位已跑 `verify-miniapp-application-api-source.ts`、`verify-miniapp-application-record-source.ts`、`pnpm --filter @nuanyi/mp typecheck/lint/build/build:mp-weixin`、`git diff --check`，均通过，预览目录时间 `2026-07-08 15:27:45 CST`。
4. 平台端：工位已跑 `pnpm --filter @nuanyi/admin-web verify:source-guards`、`typecheck`、`lint`、`build`、`git diff --check`，均通过。
5. 组长主仓受控合入四个分支后，当前 `main...origin/main [ahead 36]`，未 push。

本批风险口径：

1. API、小程序两包仍是 test/guard/docs-only，不要求额外重启 3001 或重建小程序运行态。
2. 企业端这包还是 copy 收口，`occupationCode/standardJobCode` 仍未进入 payload。
3. 平台端虽然迁出 1 个 guard，但 watcher/high CPU 问题仍未被彻底验证为已解决。

2026-07-08 四端续包受控合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小蒋 | `ENTERPRISE-STANDARD-JOB-CATALOG-TITLE-SYNC-03` | 已合入 `d17d07e8`：标准岗位清空选择后明确提示“不改当前标题”，继续保持 catalog 仅辅助填写 `title`，不提交 `occupationCode/standardJobCode`。 |
| 小习 | `API-MINIAPP-APPLICATION-DOMAIN-ERROR-CODE-CLOSEOUT-03` | 已合入 `a7c7fc1c`：补 contract/source guard 证据，锁住 miniapp application create mapper 优先看 domain code，不再回看 `error.message`；不改 runtime。 |
| 小邓 | `MP-APPLICATION-CREATE-RETRY-UX-SMOKE-03` | 已合入 `4ea71a64`：补 source guard，锁住投递 create 失败后主按钮会解除 disabled，用户可继续重试；不改 runtime。 |
| 小毛 | `ADMIN-SOURCE-GUARD-OUT-OF-SRC-PREFLIGHT-04` | 已合入 `80e1abaa`：docs-only 记录下一个最安全候选 `company-onboarding-demo-checklist.typecheck.ts`，继续坚持“一刀一文件迁移 + 单独验证”。 |

本批合后验证：

1. 企业端：工位已跑 `verify-company-job-publish-final.mjs`、`verify-job-publish-page-auth-address-ux.mjs`、`pnpm --filter @nuanyi/enterprise-web lint`、`build`，并重启 3002 验到 `http://127.0.0.1:3002/jobs/new` HTTP 200。
2. API：工位已跑 `miniapp-application-error-code-preflight.test.ts`、`miniapp-application-http-error-shape-contract.test.ts`、`field-dictionary-source-guard.test.ts`、`pnpm --filter @nuanyi/api test/typecheck/lint/build`、`git diff --check`，均通过。
3. 小程序：工位已跑 `verify-miniapp-application-api-source.ts`、`verify-miniapp-application-record-source.ts`、`pnpm --filter @nuanyi/mp typecheck/lint/build/build:mp-weixin`、`git diff --check`，均通过，预览目录时间 `2026-07-08 15:21:21 CST`。
4. 平台端：工位已跑 `git diff --check`、`git status --short --branch`，docs-only clean 收口。
5. 组长主仓受控合入四个分支后，`git status --short --branch` clean，当前 `main...origin/main [ahead 24]`，未 push。

本批风险口径：

1. API、小程序、平台端三包均为 test/guard/docs-only，不要求额外重启 3001 / 3003 或重建小程序运行态。
2. 企业端这包是轻量 UX 收口，仍未把 `occupationCode/standardJobCode` 送入 payload，后续还需 API/DTO 主线继续推进。
3. 平台端仍停在 preflight 结论，watcher/high CPU 问题还没被真正修复。

2026-07-08 enterprise / admin / API 受控合入补记：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小蒋 | `ENTERPRISE-VERIFY-CWD-RUNNER-SLIM-01` | 已合入 `a7973b8d`：`verify-company-job-publish-final.mjs` 改为从脚本目录定位 `apps/enterprise-web`，不再依赖 `process.cwd()` 恰好等于企业端根目录；repo root 和 `apps/enterprise-web` 两种 cwd 调用都通过。 |
| 小蒋 | `ENTERPRISE-COMPANY-DEMO-STATE-MAINLINE-SMOKE-01` | 已合入 `2e798f01`：确认现有 `verify-certification-readiness-gate.mjs` 已覆盖 `/company` 的 `platform_pending`、`approved`、加载失败和 adapter 安全错误中文口径，无需新增 runtime 或第二个认证 smoke。 |
| 小毛 | `ADMIN-TYPECHECK-NEXT-ROUTES-INSTANT-STATE-INVESTIGATE-01` | 已合入 `b5893b46`：docs-only 调查 admin-web 首次 `typecheck` 偶发 `.next/types/validator.ts -> ./routes.js` 瞬时态，当前稳定门禁仍记录为先 `build` 再 `typecheck`；`verify:source-guards` 既有 `MODULE_TYPELESS_PACKAGE_JSON` warning 继续视为非阻断。 |
| 小习 | `API-MINIAPP-APPLICATION-HTTP-ERROR-SHAPE-MAINLINE-RECONCILE-01` | 已合入 `ec687dd9`：补回 main 缺失的 miniapp application create error seam，`createWrite()` 用 `try/catch` 包裹 domain create，把已知 domain 英文 message 收口为结构化 `400/404/409`；`precheck` 继续保持 `201 + success/canApply/blockReasons`。 |

本批合后验证：

1. 企业端：`node ./scripts/verify-company-job-publish-final.mjs`（cwd=`apps/enterprise-web`）、`node ./apps/enterprise-web/scripts/verify-company-job-publish-final.mjs`（cwd=`repo root`）、`node ./scripts/verify-job-publish-page-auth-address-ux.mjs`、`pnpm --filter @nuanyi/enterprise-web lint`、`build` 均通过。
2. 企业端 docs-only smoke：`node ./scripts/verify-certification-readiness-gate.mjs`、`pnpm --filter @nuanyi/enterprise-web lint`、`build` 均通过。
3. 平台端：`pnpm --filter @nuanyi/admin-web build`、build 后 `typecheck`、`verify:source-guards`、`lint` 均通过；既有 `MODULE_TYPELESS_PACKAGE_JSON` warning 不阻断。
4. API：`pnpm --filter @nuanyi/api exec tsx test/miniapp-application-http-error-shape-contract.test.ts`、`pnpm --filter @nuanyi/api exec tsx test/field-dictionary-source-guard.test.ts`、`pnpm --filter @nuanyi/api test`、`typecheck`、`lint`、`build` 均通过。
5. API 3001 已从主仓重启，`/api/v1/health` 返回 HTTP 200；`POST /api/v1/miniapp/applications` with `jobId=missing-job` 现返回 `{"success":false,"error":{"code":"MINIAPP_APPLICATION_JOB_NOT_FOUND","message":"职位不存在"}}`，确认新错误包络已进入运行态。
6. 主仓 `git diff --check` 通过；本批不 push。

本批风险口径：

1. 企业端两条与平台端一条都属于 verify/docs-only 收口，不需要单独重启 3002 / 3003。
2. API create error mapper 目前仍依赖 domain 既有英文 message；若后续 domain message 漂移，应升级为稳定 domain error code，而不是继续靠 message 匹配。
3. 本批只补 miniapp application create 的 HTTP 错误包络，`precheck` 继续保持现有成功包络兼容口径。

2026-07-08 API / admin / mp 受控合入补记：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小习 | `API-MINIAPP-APPLICATION-ERROR-CODE-STABILIZE-PREFLIGHT-01` | 已合入 `725fae91`：新增 `miniapp-application-error-code-preflight.test.ts`，明确 miniapp application create 当前仍是 message mapping，下一步稳定落点应在 domain error code seam；不改 runtime。 |
| 小毛 | `ADMIN-TYPECHECK-STABLE-SEQUENCE-SCRIPT-PREFLIGHT-01` | 已合入 `02e882e5`：`apps/admin-web/package.json` 新增显式 `typecheck:stable`，把 `build -> typecheck` 的稳定顺序固化成脚本，不改原 `typecheck` 语义和 runtime。 |
| 小邓 | `MP-APPLICATION-HTTP-ERROR-COPY-CONSUMPTION-GUARD-01` | 已合入 `67f49020`：`verify-miniapp-application-api-source.ts` 补 guard，锁住 create 结构化失败包络必须映射成 `undefined`，投递相关页面不得展示 `MINIAPP_APPLICATION_*`、`statusCode`、`debug/token/dto` 等工程词。 |

本批合后验证：

1. API：`pnpm --filter @nuanyi/api exec tsx test/miniapp-application-http-error-shape-contract.test.ts`、`pnpm --filter @nuanyi/api exec tsx test/miniapp-application-error-code-preflight.test.ts`、`pnpm --filter @nuanyi/api test`、`typecheck`、`lint`、`build` 均通过。
2. 平台端：`pnpm --filter @nuanyi/admin-web build`、`typecheck`、`typecheck:stable`、`verify:source-guards`、`lint` 均通过；`verify:source-guards` 仍有既有 `MODULE_TYPELESS_PACKAGE_JSON` warning，不阻断。
3. 小程序：定向 `verify-miniapp-application-api-source.ts`、`verify-miniapp-application-record-source.ts`、`verify-miniapp-job-api-source.ts` 通过；全量 `apps/mp/scripts/verify-miniapp-*` 通过，preview smoke 样本 `title="小程序预览联调职位 1783492464907"`、`jobId="job-36"`、`detailId="job-36"`。
4. 小程序：`pnpm --filter @nuanyi/mp typecheck`、`lint`、`build`、`build:mp-weixin` 均通过；Sass legacy JS API warning 仍为既有非阻断；主仓预览目录 `apps/mp/dist/build/mp-weixin` 时间 `2026-07-08 14:34:30 CST`。
5. 主仓 `git diff --check` 通过；本批不 push。

本批风险口径：

1. 三条都属于 test/guard/docs-only 收口，不需要额外重启 3001 / 3003 或小程序运行服务。
2. API miniapp application create 的稳定 error code seam 仍未落地；当前只是把“还没落”的事实钉住，避免 handoff 误报。
3. 平台端 `typecheck:stable` 只是显式稳定顺序入口，不是对 Next `.next/types` 生成瞬时态的根治。
4. 小程序这条只保证错误包络消费为安全中文和非成功态，不代表投递全链路新增 runtime 行为。

2026-07-08 组长巡检与受控合入补记：

| 负责人 | 巡检结果 | 处理 |
| --- | --- | --- |
| 小习 | 当前 worktree `/Users/hada6/.codex/worktrees/8cb4/MVP` clean；`refactor/api-application-http-error-mapper-slim-20260708` 分支已被主仓包含，无待合 diff。 | 不重复合并；可直接派下一包。 |
| 小毛 | 当前 worktree `/Users/hada6/.codex/worktrees/d9da/MVP` clean；`test/admin-job-audit-detail-safe-copy-closeout-20260708` 已在主仓 `33608751 merge: admin job audit safe copy guard` 中。 | 不重复合并；可直接派下一包。 |
| 小蒋 | `refactor/enterprise-jobs-publish-guard-slim-05-20260708` 仅改 `verify-company-job-publish-final.mjs` 与企业端 handoff/current-snapshot，fresh `verify-company-job-publish-final.mjs`、`verify-job-publish-page-auth-address-ux.mjs`、`lint`、`build` 通过，`git diff --check` 通过。 | 已受控合入主仓 `087fa6e4 merge: enterprise jobs publish guard slim`。 |
| 小邓 | `refactor/mp-job-verify-slim-05-20260708` 仅改 `verify-miniapp-application-record-source.ts` 与小程序 handoff/current-snapshot，fresh 定向 verify、`typecheck`、`lint`、`build`、`build:mp-weixin` 通过，`git diff --check` 通过。 | 已受控合入主仓 `f681b813 merge: mp job verify ponytail slim`。 |

本轮合后事实：

1. 主仓 `git diff --check` 通过，当前 `main...origin/main [ahead 267]`，未 push。
2. 企业端、小程序本轮均为 verify/docs-only，不要求主仓 3002/小程序运行态额外重启。
3. 组长在主仓直接执行 `node ./apps/enterprise-web/scripts/verify-company-job-publish-final.mjs` 会因脚本使用仓库根相对路径失败；正确执行位置仍是 `apps/enterprise-web/`。该问题是既有脚本执行 cwd 约束，不是本轮新回归。

2026-07-08 guard 瘦身四包受控合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小蒋 | `ENTERPRISE-JOBS-PUBLISH-GUARD-PONYTAIL-SLIM-06` | 已合入 `1d2bcfc5`：`verify-company-job-publish-final.mjs` 删除 new/edit 路由壳重复断言，路由边界继续由 `verify-job-publish-page-auth-address-ux.mjs` 负责；不改 runtime。 |
| 小习 | `API-PONYTAIL-FORBIDDEN-RESPONSE-HELPER-SLIM-02` | 已合入 `68dc70fb`：`field-dictionary-source-guard.test.ts` 复用 `assertSourceExcludes()` 收掉 miniapp application precheck/create forbidden token 重复循环；不改 runtime。 |
| 小毛 | `ADMIN-SOURCE-GUARD-SAFE-MOVE-07` | 已合入 `a50a23ad`：`admin-rbac-production-readiness-pack.typecheck.ts` 删除对 permission source smoke matrix 已覆盖文案 token 的重复复查；不改 runtime。 |
| 小邓 | `MP-JOB-VERIFY-PONYTAIL-SLIM-06` | 已合入 `b1b1dfec`：`verify-miniapp-application-record-source.ts` 删除 `<RecordCard>` 与 `submitInterviewAction` 两条弱重复断言；保留职位可见性、canApply/create/finally、标准岗位 catalog 边界。 |

本批合后验证：

1. 企业端：`node ./scripts/verify-company-job-publish-final.mjs`、`node ./scripts/verify-job-publish-page-auth-address-ux.mjs`、`pnpm --filter @nuanyi/enterprise-web lint`、`build` 均通过。
2. API：`pnpm --filter @nuanyi/api exec tsx test/field-dictionary-source-guard.test.ts` 通过。
3. 平台端：`pnpm --filter @nuanyi/admin-web verify:source-guards` 通过；仍有既有 `MODULE_TYPELESS_PACKAGE_JSON` warning。
4. 小程序：`verify-miniapp-job-api-source.ts`、`verify-miniapp-application-api-source.ts`、`verify-miniapp-application-record-source.ts` 均通过。
5. 主仓 `git diff --check` 通过，当前 `main...origin/main [ahead 275]`，未 push。

本批风险口径：

1. 四包均为 verify/source guard/docs-only，不要求重启 3001/3002/3003 或重建小程序预览。
2. 平台端这包只删 RBAC guard 重复复查，不代表生产 RBAC/data scope 完成。
3. 小程序继续瘦身空间很少，后续再删需逐条确认不会碰职位可见性和投递安全门禁。

2026-07-08 演示复盘三包受控合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小习 | `API-DEMO-EMPTY-RESET-SMOKE-COVERAGE-01` | 已合入 `8c3d63a2`：新增 `smoke:demo-empty-reset` 与 runner contract，锁住禁默认 seed + fresh job store 下企业入驻审核、职位审核、小程序公开职位、残疾证审核、企业职位列表均为空且 200；不做生产 reset。 |
| 小毛 | `ADMIN-AUDIT-DEMO-EMPTY-ERROR-STATE-GUARD-01` | 已合入 `88f5a504`：企业入驻审核读链路切回 shared admin client / 3003 同源代理，企业入驻审核与职位审核空态、错误态、重试入口和安全 toast 分流；不改 API。 |
| 小蒋 | `ENTERPRISE-COMPANY-ONBOARDING-DEMO-STATE-UX-01` | 已合入 `11de8837`：`/company` 企业认证状态加载失败显示安全提示，`platform_pending`/`approved` 文案只表达企业认证本侧状态，不承诺职位或小程序闭环。 |

本批合后验证：

1. `pnpm --filter @nuanyi/api exec tsx test/demo-empty-reset-smoke-runner-contract.test.ts` 通过。
2. `pnpm --filter @nuanyi/admin-web exec node --experimental-strip-types src/features/platform-pages/audit/audit-demo-empty-error-state-guard.typecheck.ts` 通过；仍有既有 `MODULE_TYPELESS_PACKAGE_JSON` warning。
3. `pnpm --filter @nuanyi/enterprise-web exec node ./scripts/verify-certification-readiness-gate.mjs` 通过。
4. 主仓 `git status --short --branch` clean，当前 `main...origin/main [ahead 145]`，未 push。

本批风险口径：

1. 企业端本包 handoff 记录过 `@nuanyi/enterprise-web typecheck` 曾命中既有 `.next/types/validator.ts -> ./routes.js` 阻塞；本轮合后只跑了 readiness guard，没有把企业端全量 typecheck 宣称为通过。
2. 平台端/企业端均有运行时代码合入，主仓 3002/3003 需重启后用户才能看到新代码。
3. 小程序 `MP-DEMO-JOB-CERTIFICATION-EMPTY-STATE-GUARD-01` 未完成，当前 dirty，已要求小邓继续当前分支收尾。

2026-07-07 组长接手巡检结论：

| 负责人 | 当前提交 | 结论 |
| --- | --- | --- |
| 小习 | `b27fc78 refactor(api): slim diagnostics test helpers` | handoff 已更新、关键验证 fresh 复跑通过、worktree clean；可进入受控集成。 |
| 小蒋 | `227d5f9 refactor(enterprise-web): slim interview mock shell` | handoff 已更新、关键验证 fresh 复跑通过、`/interviews` HTTP 200、worktree clean；可进入受控集成。 |
| 小毛 | `de00abc refactor: slim admin interview shell` + `9558121 docs: align admin interview shell handoff status` | handoff 返修已完成，当前文档与 git 事实一致；可进入受控集成。 |
| 小邓 | `65cc2cd refactor(mp): slim job expectation shell` | handoff 已更新且 worktree clean，但 `@nuanyi/mp build` / `build:mp-weixin` 失败；先不进候选合入。 |

2026-07-07 可维护性三包受控合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小习 | `API-MAINTAINABILITY-TEST-HELPER-SLIM-02` | 已合入 `f42de32`：抽 API diagnostics test-only helper，收敛 foundation diagnostics / RBAC session 测试重复断言；不改 `apps/api/src` runtime、Prisma 或 shared-kernel。 |
| 小蒋 | `ENTERPRISE-INTERVIEW-MOCK-SHELL-SLIM-01` | 已合入 `57b51eb`：企业端面试 mock 缩到代表性 fixture，收缩 policy/action 重复传递层；不改 `/jobs`、`/applications`、`/settings` 主链路。 |
| 小毛 | `ADMIN-INTERVIEW-SHELL-SLIM-01` | 已合入 `a1c11df`：平台 `/interviews` 页面壳收缩重复 JSX/readiness 文案，guard 与 handoff 已对齐；不接新 API、不新增状态机、不伪造成功。 |

本批合后验证：

1. API：`foundation-diagnostics-contract`、`rbac-session-seam-contract`、`disability-certification-production-guard`、`@nuanyi/api test/typecheck/lint` 均通过。
2. 企业端：`node apps/enterprise-web/scripts/verify-interview-status-align.mjs`、`@nuanyi/enterprise-web typecheck/lint/build` 均通过。
3. 平台端：`@nuanyi/admin-web typecheck/lint/build` 均通过。
4. `git diff --check` 通过；主仓当前 `main...origin/main [ahead 9]`，未 push。
5. 主仓服务已刷新：企业端 `http://127.0.0.1:3002/interviews` HTTP 200，PID `74301`；平台端 `http://127.0.0.1:3003/interviews` HTTP 200，PID `74780`。

2026-07-07 合并门禁专项受控合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 文档专项 | `OCCUPATION-TAXONOMY-SPEC-20260707` | 已合入 `280f198`：新增 [docs/superpowers/specs/2026-07-07-暖益标准职位库设计.md](/Users/hada6/Desktop/工作/暖益/MVP/docs/superpowers/specs/2026-07-07-暖益标准职位库设计.md)，只落标准职位库设计与 150 条种子清单，不改 runtime，不建平台词典后台。 |
| 小习 | `API-RBAC-THIN-SEAM-MAINLINE-READY-02` | 已合入 `95ff461`：新增最薄 `@RequireRoutePermission(routeKey)` decorator 和 `RoutePermissionGuard` seam，只注册/导出，不全局注册、不套 controller，不提升 `runtimeEnforced` 或 `productionReady`。 |
| 小毛 | `FIX-ADMIN-DISABILITY-AUDIT-SESSION-HEADER-REGRESSION-20260707` | 已合入 `4600029`：恢复残疾证审核 read client 通过 shared admin client 自动带 session header，补 read smoke 和 source guard；修复 3003 `/audit/disability-certifications` 读接口回归。 |

本批合后验证：

1. 标准职位库 spec：`git diff --check main...chore/occupation-taxonomy-spec-20260707` 通过；`OCC-[A-Z]{2}-[0-9]{3}` 实际匹配 152 处、唯一 150 条，和文档“15 类 * 10 条”一致。
2. API：`pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts` 通过。
3. 平台端：`node apps/admin-web/scripts/verify-disability-certification-audit-read-smoke.mjs` 通过，with header `200` 且命中 `disability-certification-audit-1`，without header `401 AUTH_ADMIN_SESSION_REQUIRED`。
4. 候选 worktree diff gate：三个候选分支 `git diff --check main...HEAD` 均通过；主仓合入前后无冲突残留。

本批 push 门禁阻断：

1. `origin/main` 当前停在 `a5b7202 docs(lead): refresh merge dashboard after interview seams`。
2. 合并门禁专项接手前，主仓 `main` 已相对 `origin/main` 预先 `ahead 59`；本轮受控合入后三条 merge 只是把本地超前量进一步扩大。
3. 因此当前不能满足“只 push 本会话按门禁合入并验证通过的本地 main 增量”这一边界；若要 push，必须先由用户确认如何处理本地主仓既有未推送历史。

2026-07-07 企业端 `/jobs` action view model 受控合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小蒋 | `ENTERPRISE-JOB-MANAGEMENT-RBAC-ACTION-VIEWMODEL-02` | 已合入 `fd33045`：`/jobs` 创建/编辑/提审/上架/下架/删除的 `enabled/disabledReason` 统一走 `resolveEnterpriseJobActionPermission` / `resolveJobActionViewModel`，页面按钮不再散落 raw 状态判断；不改 API/shared-kernel/平台端/小程序。 |

本批合后验证：

1. 候选分支 `git diff --check main...HEAD` 通过；merge-base 仍停在旧主线 `496642a`，说明是从较早 `main` 拉出的单枝收口，但本次主仓 merge 无冲突。
2. 企业端 fresh verify：`node ./scripts/verify-company-job-publish-final.mjs`、`node ./scripts/verify-disability-rbac-readiness-cr.mjs` 均通过。
3. 企业端 fresh 三件套：`pnpm --filter @nuanyi/enterprise-web typecheck`、`lint`、`build` 均通过。
4. 服务复核：原 handoff 中 `PID 46236` / `3316` 事实已过期，本轮重新从候选 worktree 启动 `http://127.0.0.1:3316/jobs` 并复核 HTTP 200，cwd 为 `/Users/hada6/.codex/worktrees/dcf0/MVP/apps/enterprise-web`。
5. 主仓最终 `git diff --check` 通过。

本批风险口径：

1. 这是企业端 `/jobs` 按钮安全消费收口，不代表 RBAC production ready。
2. 真实 permission source、完整 data scope/action scope、audit-log、公开职位 list/detail 和小程序最终展示仍依赖 API / 小程序后续收口。
3. push 门禁仍未解除：主仓当前相对 `origin/main` 存在大量既有未推送历史，本轮不能安全声称“只 push 本次企业端 merge 增量”。

2026-07-07 企业端 `/jobs` detail closeout smoke 受控合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小蒋 | `ENTERPRISE-JOB-DETAIL-CLOSEOUT-SMOKE-01` | 已合入 `77ed786`：`/jobs` 详情 Drawer、`/jobs/[jobId]/edit`、`/jobs/new` 继续走真实 adapter/action seam；API 模式下不 mock 假成功、不吞真实 API 4xx/5xx、不写“小程序可见/用户验收完成”跨端承诺。 |

本批合后验证：

1. 候选分支 `git diff --check main...HEAD` 通过，diff 只覆盖 `verify-company-job-publish-final.mjs` 与企业端 handoff/current-snapshot。
2. 候选分支 fresh verify：`node ./scripts/verify-company-job-publish-final.mjs`、`pnpm --filter @nuanyi/enterprise-web typecheck`、`lint`、`build` 均通过。
3. 主仓 merge 后复跑：`node ./apps/enterprise-web/scripts/verify-company-job-publish-final.mjs`、`pnpm --filter @nuanyi/enterprise-web typecheck`、`lint`、`build` 均通过。
4. 主仓最终 `git diff --check` 通过。

本批风险口径：

1. 本包只锁企业端详情/编辑/发布链路继续消费真实 seam，不代表跨端最终可见性或用户手动验收完成。
2. API 公开 list/detail、持久化、真实 session/RBAC/data scope 与小程序展示仍是跨端事实来源，继续留在对应队列。

2026-07-07 小程序职位详情收尾（分页后）受控合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小邓 | `MP-JOB-DETAIL-CLOSEOUT-REBASE-AFTER-PAGINATION-01` | 已合入 `6032f4b`：在 `c98d3b4` 刷新/分页主线上重放职位详情收尾，详情直达继续按 `id/jobId` 拉真实 miniapp detail API，不依赖列表缓存；同时保留 `fetchMiniappJobPage`、`hasMore`、`JOB_LIST_PAGE_SIZE=20`、`jobListRequestVersion`、下拉刷新、回 tab 静默刷新、loadMore 和顶部刷新反馈槽。 |

本批合后验证：

1. 候选分支 `main...HEAD` 复核通过：diff 只覆盖详情页、job mapper/view model、一个 application adapter 安全字段、对应 verify 与 `docs/tasks/mp/*`，没有回退职位列表刷新/分页主线文件。
2. 主仓定向 verify：`node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts`、`verify-miniapp-request-boundary.ts`、`verify-miniapp-job-api-mapper.ts` 均通过。
3. 主仓全量 `apps/mp/scripts/verify-miniapp-*` 全部通过；preview smoke 新样本返回 `title="小程序预览联调职位 1783415490880"`、`jobId="job-12"`、`listCount=1`、`detailId="job-12"`，API base 仍是本机预览 `http://127.0.0.1:3001`。
4. 主仓 `pnpm --filter @nuanyi/mp typecheck`、`lint`、`build`、`build:mp-weixin` 均通过；Sass legacy JS API warning 仍是既有非阻断。
5. 主仓 `git diff --check` 通过；主仓预览目录 `/Users/hada6/Desktop/工作/暖益/MVP/apps/mp/dist/build/mp-weixin` 当前时间 `2026-07-07 17:12:12 CST`。

本批风险口径：

1. 详情页薪资月数目前仍只展示“以企业发布信息为准”的安全说明；后续若 API 提供稳定字段，应继续只在 mapper/view model 接入。
2. 真机预览仍不能使用 `127.0.0.1:3001`，后续实机验收需要局域网 `VITE_MP_API_BASE_URL`。

2026-07-07 小程序职位详情投递前置反馈受控合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小邓 | `MP-JOB-DETAIL-ACTION-FEEDBACK-SMOKE-01` | 已合入 `484f9d6`：职位详情页 `查看投递条件` 增加防重复点击、导航中 `正在打开` 状态、安全 toast 和“当前页面不会直接提交投递”说明；无详情时提示安全中文并返回职位首页，不伪造投递成功。 |

本批合后验证：

1. 候选分支 `git diff --check main...HEAD` 通过；diff 只覆盖 `apps/mp/src/pages/jobs/detail.vue`、两个 verify 和 `docs/tasks/mp/*`，没有回退职位列表刷新/分页主线，也没有恢复职位页求职期望 tab。
2. 候选分支 fresh verify：全量 `apps/mp/scripts/verify-miniapp-*` 和 `pnpm --filter @nuanyi/mp typecheck` 通过；preview smoke 新样本返回 `title="小程序预览联调职位 1783416382283"`、`jobId="job-15"`。
3. 主仓全量 `apps/mp/scripts/verify-miniapp-*` 通过；merge 后 preview smoke 样本返回 `title="小程序预览联调职位 1783416453437"`、`jobId="job-16"`、`listCount=1`、`detailId="job-16"`。
4. 主仓 `pnpm --filter @nuanyi/mp typecheck`、`lint`、`build`、`build:mp-weixin` 均通过；Sass legacy JS API warning 仍是既有非阻断。
5. 主仓 `git diff --check` 通过；主仓预览目录 `/Users/hada6/Desktop/工作/暖益/MVP/apps/mp/dist/build/mp-weixin` 当前时间 `2026-07-07 17:27:48 CST`。

本批风险口径：

1. 详情页主按钮仍只进入投递前置校验，真实投递创建继续以后续 `/pages/applications/check` 的 create API 结果表达。
2. 真机预览仍不能使用 `127.0.0.1:3001`，需要 LAN `VITE_MP_API_BASE_URL`。

2026-07-07 平台端 dev watcher source guard 瘦身受控合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小毛 | `ADMIN-DEV-WATCHER-HIGH-CPU-SLIM-01` | 已合入 `c8cbb1b`：8 个非 runtime source guard 从 `apps/admin-web/src/features/platform-pages/shared/` 迁到 `apps/admin-web/scripts/source-guards/`，新增 `verify:source-guards` runner；`src/**/*.typecheck.ts` 数量从 41 降到 33，不改 runtime/UI。 |

本批合后验证：

1. 候选分支 `git diff --check main...HEAD` 通过；diff 只覆盖 source guard、runner、package script 和平台端 docs。
2. 主仓 `pnpm --filter @nuanyi/admin-web verify:source-guards`、`typecheck`、`lint`、`build` 均通过。
3. 主仓 `git diff --check` 通过。

本批风险口径：

1. `verify:source-guards` 运行时仍会出现既有 `MODULE_TYPELESS_PACKAGE_JSON` warning，但 8 个 guard 已显式执行通过，不构成 blocker。
2. 本包只降低 `src` watcher 压力，不代表 Next 16/Turbopack 高 CPU 现象已根治；主仓 3003 后续仍建议优先用 `pnpm exec next dev --webpack --hostname 127.0.0.1 --port 3003` 启动。

2026-07-07 API 职位演示 smoke/runbook 受控合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小习 | `API-JOB-DEMO-CLOSEOUT-SMOKE-RUNBOOK-01` | 已合入 `9b15df9`：新增 `apps/api/scripts/job-demo-closeout-smoke.ts`、runner contract、`smoke:job-demo-closeout` 命令和 runbook；只补 API 演示自检链路，不改 runtime 业务语义。 |

本批合后验证：

1. 候选分支 `git diff --check main...HEAD` 通过；diff 只覆盖 API script/test/docs 和 `apps/api/package.json`。
2. 主仓目标验证：`pnpm --filter @nuanyi/api exec tsx test/job-demo-closeout-smoke-runner-contract.test.ts`、`pnpm --filter @nuanyi/api exec tsx test/job-posting-http-contract.test.ts` 均通过。
3. 主仓 API 全量：`pnpm --filter @nuanyi/api test`、`typecheck`、`lint`、`build` 均通过。
4. 主仓 `git diff --check` 通过。
5. 本包只改 package/test/script/docs，不要求立即重启 3001；如后续需要实际跑 `pnpm --filter @nuanyi/api smoke:job-demo-closeout`，应先确认 3001 是当前主仓代码。

本批风险口径：

1. 本包只是演示 smoke/runbook，不代表生产化闭环完成。
2. 若后续底层职位闭环、audit task list 或 miniapp public DTO 被改坏，smoke 会报错，但不会自动修复底层问题。

2026-07-07 API 职位驳回编辑重提演示 contract 受控合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小习 | `API-JOB-REJECT-EDIT-RESUBMIT-DEMO-CONTRACT-01` | 已合入 `fc47ad1`：补 `job-posting-http-contract.test.ts`，锁住平台驳回后企业可读 `rejectReason`、同 `jobId` 保存编辑稿、再次提交生成新 `auditTaskId`、旧 `auditTaskId` 再审 404、再通过后 miniapp public list/detail 仍可见且不暴露 `rejectReason`；不改 `apps/api/src` runtime。 |

本批合后验证：

1. 候选分支 `git diff --check main...HEAD` 通过；diff 只覆盖 `apps/api/test/job-posting-http-contract.test.ts` 与 API handoff/current-snapshot。
2. 主仓 `pnpm --filter @nuanyi/api exec tsx test/job-posting-http-contract.test.ts` 通过。
3. 主仓 `pnpm --filter @nuanyi/api test`、`typecheck`、`lint`、`build` 均通过。
4. 主仓 `git diff --check` 通过。
5. 本包只改 test/docs，不要求因本包单独重启 3001。

本批风险口径：

1. 本包只补演示 contract，不新增一键 smoke；若后续要让组长/用户一条命令重放驳回重提链路，仍需在 `job-demo-closeout-smoke.ts` 上继续扩场景。
2. 现有企业侧重提仍沿用“同 `jobId` 保存草稿后再提交”的 runtime 口径，本包只锁行为，不改 API 语义。

2026-07-07 企业端职位演示 checklist guard 受控合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小蒋 | `ENTERPRISE-JOB-DEMO-CLOSEOUT-CHECKLIST-01` | 已合入 `5b88d01`：扩展 `verify-company-job-publish-final.mjs`，锁住 `/jobs`、`/jobs/new`、`/jobs/[jobId]/edit`、详情 Drawer 的演示路径入口/反馈/安全文案，禁止“小程序一定可见/用户已验收/生产闭环完成”等跨端承诺；只改 guard/docs。 |

本批合后验证：

1. 候选分支 `git diff --check main...HEAD` 通过；diff 只覆盖企业端 guard 与 `docs/tasks/enterprise-web/*`。
2. 主仓 `node ./apps/enterprise-web/scripts/verify-company-job-publish-final.mjs`、`pnpm --filter @nuanyi/enterprise-web typecheck`、`lint`、`build` 均通过。
3. 主仓 `git diff --check` 通过。
4. 本包只改 guard/docs，不要求重启 3002。

本批风险口径：

1. 本包只锁企业端演示路径的 source guard/checklist，不证明 API 持久化、小程序公开展示或用户最终验收结果。
2. 若后续同时合入企业端 runtime 包，再由组长按主仓实际 diff 判断是否需要重启 3002。

2026-07-07 企业端职位驳回编辑重提 UX 受控合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小蒋 | `ENTERPRISE-JOB-REJECT-EDIT-RESUBMIT-UX-01` | 已合入 `569f898`：`/jobs` 列表与详情 Drawer 在 `auditStatus='rejected'` 且有 `rejectReason` 时显式展示安全驳回原因；驳回职位继续通过 action view model 保持 `edit/submit_for_review` 可用，重提后由 adapter seam 清空旧 `rejectReason`。 |

本批合后验证：

1. 候选分支 `git diff --check main...HEAD` 通过；diff 只覆盖企业端 `/jobs` 列表/详情 reject feedback、typecheck/guard 与 `docs/tasks/enterprise-web/*`。
2. 主仓企业端 guard：`node ./scripts/verify-company-job-publish-final.mjs` 在 `apps/enterprise-web` 目录执行通过。
3. 主仓 `pnpm --filter @nuanyi/enterprise-web typecheck`、`lint`、`build` 均通过。
4. 主仓已重启企业端 3002；`http://127.0.0.1:3002/jobs` HTTP 200。
5. 主仓 `git diff --check` 通过。

本批风险口径：

1. 本包只补企业端对 API/adapter 已有 `rejectReason` 的安全展示，不证明平台复审、小程序公开展示或用户最终验收完成。
2. 驳回后再次提交仍沿用既有 adapter/action seam；若后续要做更显式的编辑引导，应继续在企业端页面层收口，不改 API 状态语义。

2026-07-07 企业端职位上架/下架详情刷新 UX 暂停：

1. `ENTERPRISE-JOB-OFFLINE-REPUBLISH-UX-01` 与已合入的 `ENTERPRISE-JOB-REJECT-EDIT-RESUBMIT-UX-01` 在 `apps/enterprise-web/scripts/verify-company-job-publish-final.mjs`、`docs/tasks/enterprise-web/current-snapshot.md`、`docs/tasks/enterprise-web/task-handoff.md` 上发生顺序冲突。
2. 当前冲突是候选间叠加冲突，不是主仓 dirty；按门禁本轮未硬合，待小蒋基于最新主仓重放或整理 handoff/guard 后再进下一轮受控合入。

2026-07-07 小程序职位列表 loadMore 失败重试 UX 受控合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小邓 | `MP-JOB-LIST-LOADMORE-RETRY-UX-01` | 已合入 `6c4eceb`：职位列表 `loadMore` 失败时保留已加载职位，显示 `更多职位加载失败，请稍后重试` 与 `重试加载更多`；重试继续复用原 `loadMoreJobs()` seam 请求同一下一页，并保留 `jobListRequestVersion` 竞态保护。 |

本批合后验证：

1. 候选分支 `git diff --check main...HEAD` 通过；diff 范围只覆盖小程序职位列表 loadMore UI、定向 verify 脚本与 `docs/tasks/mp/*`。
2. 主仓定向 verify：`node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts`、`node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts` 均通过。
3. 主仓全量 `apps/mp/scripts/verify-miniapp-*` 通过；preview smoke 样本返回 `title="小程序预览联调职位 1783417524045"`、`jobId="job-18"`、`listCount=1`、`detailId="job-18"`。
4. 主仓 `pnpm --filter @nuanyi/mp typecheck`、`lint`、`build`、`build:mp-weixin` 均通过；Sass legacy JS API warning 仍是既有非阻断。
5. 主仓 `git diff --check` 通过；主仓预览目录 `/Users/hada6/Desktop/工作/暖益/MVP/apps/mp/dist/build/mp-weixin` 当前时间 `2026-07-07 17:45:45 CST`。

本批风险口径：

1. 本包只补小程序职位列表加载更多失败反馈，不改变 API/shared-kernel/企业端/平台端契约。
2. 真机预览若继续使用 `127.0.0.1:3001` 仍不可达；需要 LAN `VITE_MP_API_BASE_URL` 才能连到本机 API。

2026-07-07 API 小程序职位详情字段契约受控合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小习 | `API-MINIAPP-JOB-DETAIL-FIELDS-CONTRACT-01` | 已合入 `35cd1c6`：miniapp public jobs list/detail DTO 透出 domain 里已有的 `headcount / benefits / workTime`，并补 `companyDescription: null` 的安全空值契约；不改 shared-kernel、不改平台/企业/小程序页面。 |

本批合后验证：

1. 候选分支 `git diff --check main...HEAD` 通过；diff 范围只覆盖 miniapp jobs application service / DTO、两个 job posting contract test 和 API docs。
2. 主仓 API 目标 contracts：`pnpm --filter @nuanyi/api exec tsx test/job-posting-flow.test.ts`、`pnpm --filter @nuanyi/api exec tsx test/job-posting-http-contract.test.ts` 均通过。
3. 主仓 API 全量：`pnpm --filter @nuanyi/api test`、`typecheck`、`lint`、`build` 均通过。
4. 合后已从主仓重启 API 3001；`/api/v1/health` HTTP 200。
5. miniapp jobs smoke：`GET /api/v1/miniapp/jobs?page=1&pageSize=20` 样本 `job-14` 返回 `headcount=2`、`benefits=['五险一金','年度体检']`、`workTime='周一至周五 09:30-18:30'`、`companyDescription=null`；随后 `GET /api/v1/miniapp/jobs/job-14` detail 返回同样字段，`description` 仍为安全公开文案。
6. 主仓 `git diff --check` 通过。

本批风险口径：

1. `companyDescription` 当前明确是安全空值契约，不代表 API 已接企业介绍真实公开来源。
2. 本包只扩 miniapp public DTO，不变更 shared-kernel 或三端页面消费；后续若补企业介绍真实来源，应继续在 API/public mapper seam 收口。

2026-07-07 企业端职位详情/编辑反馈 UX 受控合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小蒋 | `ENTERPRISE-JOB-EDIT-DETAIL-UX-CLOSEOUT-01` | 已合入 `6f5998f`：`/jobs` 提审、上架、下架、删除等写动作成功后先刷新列表 read model，再展示 success toast；若动作已执行但列表刷新失败，则提示 `操作已执行，列表刷新失败，请稍后重试`，避免 success 但列表仍旧。 |

本批合后验证：

1. 候选分支 `git diff --check main...HEAD` 通过；diff 范围只覆盖 `jobs-management-board.tsx`、`verify-company-job-publish-final.mjs` 与企业端 docs。
2. 候选分支 fresh verify：`node ./scripts/verify-company-job-publish-final.mjs`、`pnpm --filter @nuanyi/enterprise-web typecheck`、`lint`、`build` 均通过；worktree `http://127.0.0.1:3316/jobs` HTTP 200。
3. 主仓 merge 后复跑：`node ./apps/enterprise-web/scripts/verify-company-job-publish-final.mjs`、`pnpm --filter @nuanyi/enterprise-web typecheck`、`lint`、`build` 均通过。
4. 合后已从主仓重启企业端 3002；`http://127.0.0.1:3002/jobs` HTTP 200。
5. 主仓 `git diff --check` 通过。

本批风险口径：

1. 本包只修企业端写动作后的列表刷新反馈 UX，不改变 API/shared-kernel/小程序的跨端事实来源。
2. 若后续 API 写动作返回更细刷新提示或 read model 版本号，企业端仍应只在 adapter / action helper seam 收口，不把原始后端结果散到页面。

2026-07-07 API 职位审核任务已通过计数修复受控合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小习 | `API-JOB-AUDIT-TASK-LIST-APPROVED-COUNT-FIX-01` | 已合入 `eed8c6e`：admin audit task list 不再把内部 `published` 任务从平台审核历史里过滤掉，并对平台输出统一投影为 `approved`；不改小程序公开职位链路、不改 shared-kernel、不改平台端。 |

本批合后验证：

1. 候选分支 `git diff --check main...HEAD` 通过。
2. API fresh 目标 contracts：`pnpm --filter @nuanyi/api exec tsx test/job-posting-flow.test.ts`、`pnpm --filter @nuanyi/api exec tsx test/job-posting-http-contract.test.ts` 均通过。
3. API fresh 全量：`pnpm --filter @nuanyi/api test`、`typecheck`、`lint`、`build` 均通过。
4. 合入主仓后已从主仓 `main` 重启 API 3001，并复测 `/api/v1/health` 为 HTTP 200；`jobPosting.persistence` 仍是 `runtimeProvider=devFile`、`productionReady=false` 的本地开发口径。
5. 重启后带 `x-admin-session-account-id: admin-1` 访问 `/api/v1/admin/job-posting-audit-tasks?page=1&pageSize=20` 与 `?status=approved&page=1&pageSize=20`，当前 dev data 均返回非空 `approved` 列表（含 `job-posting-audit-11` 至 `job-posting-audit-2`，以及 `job-posting-audit-7`），说明平台“已通过 0”在当前主仓进程和当前数据下已不再是空口径。
6. 若旧 `tmp/api-job-posting-store.json` 里存在没有 `auditTaskId` 的历史职位，仍属于旧 dev 数据问题，不是本包回归。

本批风险口径：

1. 修复覆盖的是已有 `auditTaskId` 映射的新链路和当前 repository reload 口径，不做旧 dev-file 历史数据补数。
2. 平台“全部/已通过 0”在当前 dev data 下理论上已修复；若重启后某台本地实例仍为 0，应先区分是旧 API 进程未切主仓，还是旧本地数据缺少 `auditTaskId`。

2026-07-06 20:10 CST 最新合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小蒋 | `ENTERPRISE-INTERVIEW-OPERATIONS-SEAM-PACK-02` | 已合入 `e90aae2`：企业端 `/interviews` 列表补地点/链接、最近动作等运营字段 seam，动作反馈继续只走安全 view model；主仓企业三件套已在分支侧通过。 |
| 小毛 | `ADMIN-INTERVIEW-OPERATIONS-SEAM-PACK-02` | 已合入 `b94139e`：平台 `/interviews` 补运营筛选/分组、投递/材料/无障碍安全摘要和 source guard；主仓 `@nuanyi/admin-web typecheck/lint/build` 已复跑通过。 |
| 小邓 | `MP-JOB-EXPECTATION-EDIT-GUARD-PACK-02` | 已合入 `7abced0`：小程序求职期望补编辑/删除/新增 readiness seam、薪资方式、数量/必填/面议边界 guard；主仓关键 guard 与 `@nuanyi/mp lint/typecheck/build/build:mp-weixin` 已复跑通过。 |

组长补充热修：

1. 主仓 `apps/mp/src/pages/jobs/expectations.vue` 已补一处集成热修：求职期望页不可用动作保持灰态，但仍允许点击后弹出 readiness 中文提示，避免原生 `disabled` 吞掉提示。

## 3. 当前闭环状态

当前业务主线：职位发布、审核、展示闭环启动。

链路：

```text
企业端创建/提交职位 -> 平台端审核职位 -> 企业端查看审核结果 -> 审核通过后上架 -> 小程序展示已发布职位
```

当前已知事实：

1. 职位发布/审核任务已进入 `main`：API 已补 shared-kernel `JobStatus`、职位 DTO、审核日志 DTO 和 dev/in-memory 纵向流；平台端、企业端已接入真实 API adapter，业务 mock 不再作为审核/职位真实验收主路径。
2. 旧 API/企业端/平台端 worktree 均存在历史 dirty/untracked，只能只读参考；2026-06-30 已从主集成基线新建三个干净收尾 worktree。
3. 主集成已补 `a932bac test(api): cover company onboarding current guard`，用领域层回归测试锁住“旧审核单 409、当前单可审核、企业 current 与平台列表一致”。
4. 2026-06-30 已将三端收尾原子提交集成到主 worktree：`14fe46b` shared-kernel 企业入驻契约、`25130b0` 企业端 current session 透传、`d12c1f2` 平台端审核 API 路径修正。
5. 2026-06-30 第二批双轨提交也已集成：`b28c535` API 运行时代码消费 shared-kernel 企业入驻契约、`407313e` 平台端审核 API endpoint 守卫收紧、`fff4336` 企业端 handoff 标记已集成并进入 E2E 准备。
6. 主集成验证已通过：`@nuanyi/shared-kernel typecheck/lint/build`、`@nuanyi/api test/typecheck/lint/build`、`@nuanyi/enterprise-web typecheck/lint/build`、`@nuanyi/admin-web typecheck/lint/build`；第二批集成后已复跑 API test/typecheck/lint/build、企业端 typecheck/lint/build、平台端 typecheck/lint/build。
7. 2026-06-30 用户已在主集成服务完成页面验收：企业端提交审核、平台端查看/审核、日志、审核后企业端状态刷新均通过。
8. 本轮联调中修复并提交两处路由问题：`7c9bda7` API 全局前缀对齐 `/api/v1`，`cece588` 企业端 adapter 默认同源路径对齐 `/api/v1`。
9. 企业入驻 API 仍是 dev/in-memory 联调形态，重启 API 会清空测试记录；尚未落 Prisma 持久化。
10. 职位流程命中公共底座：`JobStatus`、`AuditType.JobPosting`、职位 DTO、审核日志、分页、权限和 session/RBAC 边界必须先定。
11. 职位状态口径来自 PRD/技术方案：`draft / pending_audit / audit_rejected / approved / published / offline`。
12. 职位编辑重新审核沿用技术方案推荐口径：已上架职位编辑应创建新版本，审核通过后替换；本轮若做内存 MVP，必须在 handoff 写清生产化替换点。
13. 前端不得绕过 adapter 直接请求旧 fixture 或页面内拼 API。
14. 所有前端业务时间展示统一 `YYYY-MM-DD HH:mm:ss`；API 可返回 ISO。
15. 企业端/平台端职位与入驻审核验收默认走真实 API adapter；如后续为新页面先行使用 mock，mock 只能位于 adapter/dev fixture 层，页面组件仍只调用 adapter，且 handoff 必须写清切换真实 API 的开关和待替换点。
16. 2026-06-30 职位流程第一批主集成已完成 cherry-pick：`17da663` API 职位基础、`2f18ed5` 契约保护、`6ab14ac` repository port、`1cec429` 平台职位审核 mock 页、`89225d8` 平台路径修正、`aa6b16d` 平台 DTO 映射、`5ef45e3` 平台日志 profile 修正、`8859e1f` 企业职位 mock 页、`3775845` 企业 API adapter、`112360a` 企业筛选布局、`5f1c907` 企业页头移除。
17. 本批主集成验证已通过：`@nuanyi/shared-kernel typecheck/lint/build`、`@nuanyi/api test/typecheck/lint/build`、`@nuanyi/enterprise-web typecheck/lint/build`、`@nuanyi/admin-web typecheck/lint/build`。
18. 本批仍不是职位真实联调完成：企业端/平台端默认 mock；真实 API 模式、Prisma 持久化、真实 session/RBAC、文件/地图等生产化能力后续分刀推进。
19. 企业端/平台端职位字段口径已按页面验收调整：企业端发布职位字段顺序为职位标题、经验/学历、最低/最高薪资、工作城市（省/市/区）、详细地址、无障碍适配、职位详情；企业端查看职位与该顺序一致，审核/上下架状态放 Drawer 右上角；平台端职位审核详情 = 企业端发布字段 + 企业名称。
20. Web 后台壳统一规则已确认：桌面 sidebar 固定满高，内容区独立滚动，底部去除无功能 icon。
21. 小程序当前不是业务逻辑卡死，而是上下文/环境卡住：`/Users/hada6/.codex/worktrees/6ae6/MVP` 是旧视觉预览 worktree，`.worktrees/codex/mp-job-flow` 是职位展示准备 worktree，微信开发者工具曾打开旧 `dist/build/mp-weixin` 产物导致用户看不到新改动；小邓继续前必须先刷新 `docs/tasks/mp/task-handoff.md`，说明当前采用哪个 worktree 和预览目录。
22. 2026-06-30 非小程序最新主集成已完成 cherry-pick：文档 `9e2fca5`；API schema/迁移计划 `a3c9271`、`191b171`、`b05a1bf`；企业端 `308765b`、`7f08fd8`、`1fce654`、`3619cde`、`848ee08`；平台端 `0d7ea31`、`7a280f5`、`5903277`、`3051aca`、`bf25921`、`914a474`。
23. 本轮主集成验证已通过：`@nuanyi/shared-kernel typecheck/lint/build`、`@nuanyi/api test/typecheck/lint/build`、`@nuanyi/enterprise-web typecheck/lint/build`、`@nuanyi/admin-web typecheck/lint/build`。
24. 本轮仍不是职位真实持久化完成：API 已有 Prisma schema 和 migration/adapter 计划，但未生成 migration、未执行数据库迁移、未实现 Prisma adapter；职位/入驻审核已进入页面 API 验收阶段，企业端/平台端不得继续默认展示业务 mock 数据，API 不可用时应展示空态或错误态。
25. 职位字段规则 v1 已由用户拍板：职位标题 14 个字以内；职位详情为富文本且按纯文本 5000 字以内；详细地址 30 字以内；无障碍适配最多 3 个且单个 6 个字以内；薪资支持面议，非面议时最低/最高薪资范围为 0-999999 元；审核驳回原因、备注、日志原因沿用 100 字以内；福利待遇、工作时间、岗位标签、招聘人数后续再定。
26. Web 后台列表交互进入全局统一口径：小屏表格字段较多时必须横向滑动；搜索输入不即时过滤，只有回车、查询按钮、重置或 Tab 切换才刷新；企业端操作按钮常显置灰，职位列表按 2 个按钮一行排列。
27. 2026-06-30 职位审核状态口径复核：平台端职位审核列表不展示“待人工复核”tab；当前可见 tab 为待审核、全部、已通过、已驳回。`risk_review` 不作为职位审核 MVP 前台筛选入口，若 API 临时返回则按待审核兜底展示。
28. 同岗位多条记录根因已定位并在主集成修复：企业端带 `jobId` 保存草稿时，API 原先总是新建 `jobId/jobGroupId`，导致修改后再提审成为新职位；现在 `jobId` 走更新原职位路径，审核历史仍按稳定 `jobId` 聚合。
29. `offline/已下架` 不建议从公共底座删除：它表达“曾上架后主动下架，不进入小程序职位流”，不同于 `approved/not_published` 的“审核通过但待上架”。MVP 页面可弱化或不默认展示已下架 tab，但内部状态和日志应保留。
30. 职位上下架状态机口径已补充：`approved` 可首次上架为 `published`；`published` 可下架为 `offline`；`offline` 未编辑时可再次上架为 `published`，编辑后才需重新提交审核。API 不得再用“仅 approved 可上架”拦截已下架再上架。
31. 企业职位真实删除已进入 `main`：`DELETE /api/v1/enterprise/jobs/:jobId` 支持 `draft / audit_rejected / offline` 删除，`pending_audit / approved / published` 不可删除；企业端 adapter 已接入真实 DELETE。若删除再次失败，优先确认 3001 是否从最新 `main` 启动。
32. 2026-07-02 面试/投递线索主线最新批次已进入 `main`：
    - `b0a0b7c` API 面试 read Prisma row-like mapper/query shape。
    - `6c1f7d8` 小程序面试详情/消息跳转/加载失败空态 polish。
    - `db16478` 企业端面试 read API 字段缺口集中兜底。
    - `9ede973` 平台端残疾人认证审核页壳材料/待 API 接入提示 polish。
    - `882ab45` 平台端投递线索池动作提交态、详情刷新和跟进记录即时展示 polish。
    - `db40648` 小程序求职者接受/拒绝面试 action API 接入。
    - `1f90e48` API 面试/投递/线索 Prisma schema 与新增表 migration。
    - `2ad33b5` 企业端面试动作 API 接入。
    - `84447f7` 平台端投递线索池 E2E 状态 polish。
    - `688b586` 小程序投递记录/投递详情/面试动作端内 E2E polish。
    - `54c807d` API 补齐 Job/job audit Prisma migration history，并增加 migration 顺序合同测试。
    - `1dd6a2c` 企业端再次邀约表单契约缺口规格与最小提示。
    - `0c0aa62` 平台端残疾人认证审核真实接入准备壳。
    - `27097e8` 小程序残疾人认证入口缺口规格、pending 占位文案和 source guard。
    - `d5fbb03` API 投递/面试/线索 Prisma read adapter 与 provider 边界。
    - `fdaa365` 企业端简历/面试验收守卫与回归清单。
    - `942baf8` 平台端审核壳组件化边界准备。
    - `95b3dc5` 小程序残疾人认证入口 UX polish。
    - `343b82b` API 投递/面试/线索 read-only HTTP/BFF path 接入 Prisma read provider。
    - `1d5c658` API 小程序投递创建 Prisma write UOW 最小切片。
    - `515db0d` 企业端收到的简历/面试页 E2E UX polish。
    - `3d1cf3e` 平台端线索池和审核壳验收守卫。
    - `0042027` 小程序投递/面试动作验收体验 polish。
33. 最新批次主集成验证已通过：API contract/test/typecheck/lint/build，小程序 interview guards/lint/typecheck/build/build:mp-weixin，企业端 typecheck/lint/build，平台端 typecheck/lint/build，`git diff --check` 和冲突标记扫描。本次平台/小程序集成后复跑：`@nuanyi/admin-web typecheck/lint/build`、小程序 interview actions/read/message/application guards、`@nuanyi/mp lint/typecheck/build/build:mp-weixin`。本次 API schema 集成后复跑：`@nuanyi/api resume-lead-contract/test/typecheck/lint/build`、`prisma validate`、`git diff --check`。本次企业/平台集成后复跑：`@nuanyi/enterprise-web typecheck/lint/build`、`@nuanyi/admin-web typecheck/lint/build`、`git diff --check`。本次小程序 E2E polish 集成后复跑：四个小程序 source guard、`@nuanyi/mp lint/typecheck/build/build:mp-weixin`、`git diff --check`。本次 API Job migration drift 集成后复跑：`@nuanyi/api resume-lead-contract/test/typecheck/lint/build`、`prisma validate`、`git diff --check`。
34. 本次企业/平台最新集成后复跑：`@nuanyi/enterprise-web typecheck/lint/build`、`@nuanyi/admin-web typecheck/lint/build`、`git diff --check`。企业 lint 同时覆盖时间筛选、简历字段字典、投递动作边界和面试状态守卫。
35. 本次小程序残疾人认证入口缺口规格集成后复跑：`verify-miniapp-disability-cert-entry-source`、`verify-miniapp-request-boundary`、`verify-miniapp-resume-api-source`、`verify-miniapp-resume-api-mapper`、`@nuanyi/mp lint/typecheck/build/build:mp-weixin`、`git diff --check`。源提交文档前三行尾空格已在主集成提交中顺手修正。
36. 本次 API Prisma read adapter 集成后复跑：`@nuanyi/api resume-lead-contract/test/typecheck/lint/build`、`git diff --check`。本刀只落 read adapter/provider 边界，HTTP read path 尚未切到 Prisma。
37. 本次企业/平台/小程序最新集成后复跑：`@nuanyi/enterprise-web typecheck/lint/build`、`@nuanyi/admin-web typecheck/lint/build`、`@nuanyi/mp typecheck/lint/build/build:mp-weixin`、小程序残疾人认证入口/request boundary source guards、`git diff --check`。
38. 本次 API read wiring 集成后复跑：`@nuanyi/api resume-lead-contract/test/typecheck/lint/build`、`git diff --check`。写路径仍未 Prisma 化，下一刀单独切 UOW。
39. 本次 API/企业/平台/小程序最新集成后复跑：`@nuanyi/api resume-lead-contract/test/typecheck/lint/build`、`@nuanyi/enterprise-web typecheck/lint/build`、`@nuanyi/admin-web typecheck/lint/build`、小程序 interview/application/disability/request guards、`@nuanyi/mp lint/typecheck/build/build:mp-weixin`、`git diff --check`。小程序构建仍有 Sass legacy JS API deprecation warning，未阻断。
40. 本次平台端线索池 action renderer/detail drawer 拆分集成后复跑：`@nuanyi/admin-web typecheck/lint/build`、`git diff --check HEAD~3..HEAD`，主测平台端已从主仓重启，`http://127.0.0.1:3003/leads` HTTP 200。合入提交：`42bbe0d`、`4ee8ead`、`194cd68`。
41. 本次企业端 jobs adapter/applications board 结构拆分集成后复跑：`@nuanyi/enterprise-web typecheck/lint/build`、`git diff --check HEAD~1..HEAD`，主测企业端已从主仓重启，`http://127.0.0.1:3002/jobs`、`/applications`、`/dashboard` HTTP 200。合入提交：`5e6a197`。
42. 本次企业端完整路径面包屑集成后复跑：`@nuanyi/enterprise-web typecheck/lint/build`、`git diff --check`。合入提交：`7327eab` 企业端职位管理二级菜单/地址选择 polish、`24319b6` 企业端可点击面包屑与去页面标题、`a45fec7` 完整路径面包屑纠偏；主集成 merge commit 为 `805878b`。主测企业端已从主仓重启到 `http://127.0.0.1:3002`，`/jobs`、`/jobs/new`、`/jobs/job-1/edit`、`/applications`、`/dashboard` HTTP 200；当前 PID `31315`，cwd 为主仓 `apps/enterprise-web`。
43. 本次小程序简历卡片化编辑入口集成没有整支合并 `codex/mp-job-flow`，因为该分支相对当前 `main` 存在旧基线漂移和跨端删除风险；老梁只将小邓最新小程序简历 UI 提交意图安全移植到当前主线，保留现有 `loadCurrentResume()` / `resume-adapter` / `/api/v1/miniapp/resume/current` 边界。复跑：`@nuanyi/mp lint/typecheck/build/build:mp-weixin`、小程序 resume/request source guards、`git diff --check`。微信预览目录已刷新：`apps/mp/dist/build/mp-weixin`，生成时间 `2026-07-02 18:55:16 CST`。
44. 本次平台端筛选区/面包屑/审核列表分区集成后复跑：`@nuanyi/admin-web typecheck/lint/build`、`git diff --check HEAD~1..HEAD`。合入提交：`aa4edd8`、`23ff7f8`、`12e2105`、`22ee4c9`、`eaeb828`、`79d5e45`、`2f7a58f`；主集成 merge commit 为 `3a0cb4d`。主测平台端已从主仓重启到 `http://127.0.0.1:3003`，`/dashboard`、`/leads`、`/audit/company-onboarding`、`/audit/job-postings`、`/audit/disability-certifications` HTTP 200；当前 PID `41838`，cwd 为主仓 `apps/admin-web`。本轮企业端仍在开发中，未合入。
45. 本次企业端响应式筛选区、职位列表发布按钮同行、简历匹配状态圆点和“不合适”按钮色集成后复跑：`@nuanyi/enterprise-web typecheck/lint/build`、`git diff --check HEAD~1..HEAD`。合入提交：`6a210f5`、`1ef5be1`；主集成 merge commit 为 `519c5c1`。主测企业端已从主仓重启到 `http://127.0.0.1:3002`，`/jobs`、`/applications`、`/interviews`、`/settings/accounts`、`/settings/roles` HTTP 200；当前 PID `55878`，cwd 为主仓 `apps/enterprise-web`。

## 3.1 双轨节奏

为平衡新功能速度和测试环境稳定，当前采用双轨并行：

1. 主集成轨：老梁只在 `/Users/hada6/Desktop/工作/暖益/MVP` 维护一个可测试版本，负责接收干净原子提交、跑验证、重启服务、给用户测试地址。
2. 功能开发轨：小蒋、小毛、小习可在各自干净 worktree 继续做下一小刀，但不得直接给用户测试地址，不得绕过主集成轨。
3. 公共底座轨：DTO、状态、权限、日志、流程等共享契约先经 shared-kernel/API 收口，再允许前端按 adapter 并行开发。
4. 用户只测主集成地址；子 worktree 只交 commit 和 handoff，不作为验收环境。
5. 老梁按 1-2 小时或一个闭环节点做集成批处理，避免每个小变更都打断测试环境。
6. 页面先行轨：企业端/平台端可先交 mock 页面给用户看交互，但 mock 不得进入页面组件，不得伪装成真实联调通过。

## 4. 当前派工

| 负责人 | 任务 | 验收点 |
| --- | --- | --- |
| 小习 | `API-RBAC-PRODUCTION-SOURCE-PACK-01` | 已合入本地 `main`：ProductionPolicySourcePort 与 policy source preflight 已落，默认仍 `productionReady=false`；等待下一包真实 managed config / runtime promotion 派工。 |
| 小毛 | `ADMIN-RBAC-PRODUCTION-READINESS-PACK-01` | 已合入本地 `main`：平台 RBAC production readiness guard 与验收矩阵已落；等待下一包真实 action/data-scope facade smoke 派工。 |
| 小蒋 | `ENTERPRISE-RBAC-DATA-SCOPE-PACK-01` | 已合入本地 `main`：企业端 data scope/action scope guard 与 action helper 矩阵已落；等待下一包真实 action result / session UX smoke 派工。 |
| 小邓 | `MP-WECHAT-MATERIAL-READINESS-PACK-01` | 已合入本地 `main`：小程序微信登录/material provider readiness guard 已落；等待下一包真实 provider adapter seam 派工。 |

2026-07-06 16:05 CST 最新合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小习 | `API-RBAC-DATASCOPE-AUDIT-PACK-01` | 已合入 `6e430a6`：health-safe diagnostics 已补 data scope enforcement preflight 与 audit-log preflight；`productionReady=false`，真实权限源、完整 data scope、foundation audit-log 仍为 blocker。 |
| 小毛 | `ADMIN-RBAC-AUDIT-DATASCOPE-CONSUMPTION-PACK-01` | 已合入 `98869af`：平台审核中心、线索池、settings/logs/configs/risk 的 audit-log/dataScope 消费边界 guard 已落；只改 guard/docs，无 runtime UI 改动。 |
| 小蒋 | `ENTERPRISE-RBAC-DATASCOPE-AUDIT-UX-PACK-01` | 已合入 `02e9300`：企业 jobs/applications/interviews/settings 的 data scope、audit-log readiness、session/no-permission UX smoke guard 已落；只改 guard/docs。 |
| 小邓 | `MP-RBAC-SESSION-MATERIAL-AUDIT-PACK-01` | 已合入 `4f5332b`：小程序 candidate session、安全材料访问、RBAC 隔离与 audit-log 生产完成防误报 guard 已落；小程序预览目录已刷新。 |

2026-07-06 16:20 CST 最新合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小毛 | `ADMIN-RBAC-AUDIT-DATASCOPE-VIEWMODEL-SEAMS-01` | 已合入 `f1b41ec`：平台新增 `admin-rbac-viewmodel-seams` 与 typecheck guard，锁住 audit-log/dataScope/reviewerScope 只能经 adapter/view model/facade 输出安全字段；只改 seam/guard/docs，无 runtime UI 改动。 |
| 小蒋 | `ENTERPRISE-RBAC-ACTION-AUDIT-VIEWMODEL-SEAMS-01` | 已合入 `5f6e668`：企业端 applications/interviews/jobs action feedback 与 permission facade 预留 type-only audit/action scope seam，并收紧 RBAC readiness guard；不改变按钮可见性或请求行为。 |
| 小邓 | `MP-MATERIAL-SESSION-AUDIT-VIEWMODEL-SEAMS-01` | 已合入 `5b03f03`：小程序 source guard 加固 candidate session safe UX、材料访问/audit view model seam、miniapp RBAC 隔离；主仓小程序预览刷新到 `2026-07-06 16:17:58 CST`。 |

本轮合后验证：

1. `@nuanyi/admin-web typecheck/lint/build`：通过。
2. `@nuanyi/enterprise-web typecheck/lint/build`：通过。
3. 全量 `apps/mp/scripts/verify-miniapp-*`、`@nuanyi/mp lint/typecheck/build/build:mp-weixin`：通过；Sass legacy JS API warning 仍为既有非阻断。
4. `git diff --check`：通过；API `http://127.0.0.1:3001/api/v1/health` HTTP 200。
5. 主仓 `main...origin/main [ahead 96]`，未 push。

当前未合入：

| 负责人 | 状态 | 处理 |
| --- | --- | --- |
| 小习 | `API-RBAC-AUDIT-DATASCOPE-RUNTIME-SEAMS-01` 已在 `d61e8c3` 完成，随后合入本地 `main`。 | 已合并为 `304fe3b merge: api rbac audit datascope runtime seams`；下一包继续推进真实权限源 / data scope / audit-log promotion seam。 |

2026-07-06 16:30 CST API 补合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小习 | `API-RBAC-AUDIT-DATASCOPE-RUNTIME-SEAMS-01` | 已合入 `304fe3b`：新增 foundation audit-log writer port/preflight seam、data scope runtime evidence port、health-safe diagnostics 接入；仍 `productionReady=false`，真实 permission backend/config source、真实 session/SSO、完整 data scope enforcement、foundation audit-log production writer、Postgres migration replay 仍为 blocker。 |

API 合后验证：

1. `foundation-diagnostics-contract`、`rbac-session-seam-contract`、`disability-certification-production-guard`：通过。
2. `@nuanyi/api test/typecheck/lint/build`：通过。
3. `git diff --check`：通过。
4. 主仓 API `http://127.0.0.1:3001/api/v1/health` HTTP 200。

2026-07-06 16:34 CST 企业/小程序补合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小蒋 | `ENTERPRISE-RBAC-REAL-ACTION-RESULT-VIEWMODEL-PACK-01` | 已合入 `c3b7937`：企业 action helper/facade 增加 `refreshNeeded` type-only seam，收紧真实 action result 只能进入 view model 的 guard；不改变运行时按钮或请求行为。 |
| 小邓 | `MP-MATERIAL-SESSION-PROVIDER-ADAPTER-SMOKE-PACK-01` | 已合入 `8d1f160`：小程序 candidate session/material provider adapter smoke guard 已落；主仓小程序预览刷新到 `2026-07-06 16:30:03 CST`。 |

本轮企业/小程序合后验证：

1. `@nuanyi/enterprise-web typecheck/lint/build`：通过。
2. 全量 `apps/mp/scripts/verify-miniapp-*`、`@nuanyi/mp lint/typecheck/build/build:mp-weixin`：通过；Sass legacy JS API warning 仍为既有非阻断。
3. `git diff --check`：通过；API `http://127.0.0.1:3001/api/v1/health` HTTP 200。

2026-07-06 16:40 CST 平台补合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小毛 | `ADMIN-RBAC-REAL-ACTION-RESULT-VIEWMODEL-PACK-01` | 已合入 `ad5f0a1`：平台 action result view model seam 与 guard 已落，审核中心/线索池 action result 只能收敛为 `actionExecuted/safeMessage/disabledReason/refreshNeeded` 等安全字段；不接真实权限后端，不声明生产审计日志完成。 |

平台合后验证：

1. `@nuanyi/admin-web typecheck/lint/build`：通过。
2. `git diff --check`：通过；API `http://127.0.0.1:3001/api/v1/health` HTTP 200。

2026-07-06 13:34 CST 当前派工准备：

| 负责人 | 下一任务 | 验收点 |
| --- | --- | --- |
| 小习 | `API-APPLICATION-INTERVIEW-LEAD-WRITE-UOW-01` | 从最新 `main` 新分支；梳理企业投递动作、企业面试动作、平台线索动作写事务 UOW 的 API/domain/repository seam，优先补真实事务和结构化错误；不得把 RBAC 全量完成或生产持久化完成写死。 |
| 小蒋 | `ENTERPRISE-APPLICATION-INTERVIEW-WRITE-ACTION-CONSUMPTION-01` | 等 API 明确契约后只在 adapter/facade 消费真实动作结果；先补现有动作按钮、toast、disabledReason 与 pending/readiness 边界，不在页面推导权限或伪成功。 |
| 小毛 | `ADMIN-LEAD-WRITE-ACTION-CONSUMPTION-01` | 线索池 assign/follow/complete 只消费 API 稳定 action result；保持线索四态，完单原因不拆状态；settings/risk/logs/configs 仍不得误报生产完成。 |
| 小邓 | `MP-APPLICATION-INTERVIEW-ACTION-PRODUCTION-GATE-01` | 投递 precheck/create、记录、面试接受/拒绝只消费候选人本人态普通业务响应；真实登录仍只替换 provider/adapter，不新增权限码，不把 fallback/dev header 当生产能力。 |

当前纠偏口径：投递/面试已有切片、页面、adapter、read/write seam 和 guard，但不能称“模块完整完成”或“生产闭环已收口”。truth gate 本轮只钉事实和防误报，不扩业务状态、权限码或 DTO。

2026-07-06 15:40 CST 下一包派工准备：

| 负责人 | 下一任务包 | 验收点 |
| --- | --- | --- |
| 小习 | `API-RBAC-MANAGED-POLICY-SOURCE-PACK-01` | 从最新 `main` 新分支；在 `ProductionPolicySourcePort` 后补 managed/local config adapter contract、admin read promotion 最小 runtime evidence、结构化 503/403 错误；不得接真实密钥或外部服务，不得把 `productionReady` 改 true。 |
| 小毛 | `ADMIN-RBAC-ACTION-DATASCOPE-SMOKE-PACK-01` | 从最新 `main` 新分支；平台审核中心/线索池补真实 action/dataScope view model smoke guard、settings logs/configs/risk 非生产文案 guard、验收矩阵；页面 TSX 不读 diagnostics/policySource/dataScope。 |
| 小蒋 | `ENTERPRISE-ACTION-SESSION-UX-SMOKE-PACK-01` | 从最新 `main` 新分支；企业 applications/interviews/jobs 补 action result 刷新 smoke、无权限/会话过期安全中文 UX guard、settings 权限文案矩阵；不改 API 契约，不在页面推导权限。 |
| 小邓 | `MP-WECHAT-MATERIAL-PROVIDER-SEAM-PACK-01` | 从最新 `main` 新分支；小程序补真实微信登录 provider adapter seam、材料上传/查看 provider seam source guard、认证/投递材料预览 smoke 矩阵；不接真实 OSS 密钥，不新增权限码。 |

2026-07-06 16:22 CST 下一包派工：

| 负责人 | 下一任务包 | 验收点 |
| --- | --- | --- |
| 小习 | 继续 `API-RBAC-AUDIT-DATASCOPE-RUNTIME-SEAMS-01` | 当前包必须收口：foundation audit-log writer port/preflight seam、data scope runtime evidence、health-safe diagnostics、API handoff/current-snapshot、完整 API 验证和 clean commit；完成前不得新开 API 包。 |
| 小毛 | `ADMIN-RBAC-REAL-ACTION-RESULT-VIEWMODEL-PACK-01` | 从最新 `main` 新分支；把审核中心与线索池 action result 的安全 view model 消费位梳理成可接 API 的 facade 矩阵，补 actionExecuted/safeMessage/disabledReason/refreshNeeded guard；不得直读 diagnostics/policySource/dataScope/raw backend。 |
| 小蒋 | `ENTERPRISE-RBAC-REAL-ACTION-RESULT-VIEWMODEL-PACK-01` | 从最新 `main` 新分支；企业 jobs/applications/interviews 的 action helper/facade 补真实 action result view model seam、会话过期/无权限安全中文矩阵、settings RBAC 非生产边界 guard；不改 API 契约，不伪造成功。 |
| 小邓 | `MP-MATERIAL-SESSION-PROVIDER-ADAPTER-SMOKE-PACK-01` | 从最新 `main` 新分支；小程序材料上传/查看、认证材料摘要、候选人本人态 request provider seam 增加 adapter smoke guard 与预览证据；不接真实微信/OSS 密钥，不新增权限码或平台 RBAC 消费。 |

2026-07-06 16:32 CST API 下一包派工补充：

| 负责人 | 下一任务包 | 验收点 |
| --- | --- | --- |
| 小习 | `API-RBAC-PROMOTION-PREFLIGHT-PACK-01` | 从最新 `main` 新分支；补真实权限源 promotion preflight、完整 data scope enforcement promotion checklist、foundation audit-log writer promotion checklist/结构化 503/403 shape；不得接真实密钥/外部服务，不得把 `productionReady` 改 true。 |

2026-07-06 16:36 CST 企业/小程序下一包派工补充：

| 负责人 | 下一任务包 | 验收点 |
| --- | --- | --- |
| 小蒋 | `ENTERPRISE-RBAC-ACTION-RESULT-CONSUMPTION-GUARD-PACK-01` | 从最新 `main` 新分支；继续补 jobs/applications/interviews action result consumption guard，锁住页面只能消费 `actionExecuted/safeMessage/disabledReason/refreshNeeded/canXxx`，不得读 raw backend/RBAC/dataScope；settings 仍不得误报生产 RBAC 完成。 |
| 小邓 | `MP-MATERIAL-SESSION-UX-SMOKE-GUARD-PACK-01` | 从最新 `main` 新分支；继续补候选人本人态 session 失败 UX、材料查看失败/过期、认证/投递材料安全预览 smoke guard，记录预览时间；不接真实微信/OSS 密钥，不新增权限码。 |

2026-07-06 16:42 CST 平台下一包派工补充：

| 负责人 | 下一任务包 | 验收点 |
| --- | --- | --- |
| 小毛 | `ADMIN-RBAC-ACTION-RESULT-CONSUMPTION-GUARD-PACK-01` | 从最新 `main` 新分支；继续补审核中心/线索池 action result consumption guard，锁住页面只消费 `actionExecuted/safeMessage/disabledReason/refreshNeeded`，不得读 diagnostics/policySource/dataScope/raw backend；logs/configs/risk 仍不得误报生产闭环。 |

2026-07-06 16:38 CST API promotion preflight 补合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小习 | `API-RBAC-PROMOTION-PREFLIGHT-PACK-01` | 已合入 `eeae46c`：`rbac.routePermissionMetadata` 已补 real permission source、data scope enforcement、foundation audit-log 三类 promotion checklist；health-safe 输出只含 count/boolean/reason，仍 `productionReady=false`，不提升 route runtime enforcement。 |

API 合后验证：

1. `foundation-diagnostics-contract`、`rbac-session-seam-contract`、`disability-certification-production-guard`：通过。
2. `@nuanyi/api test/typecheck/lint/build`：通过。
3. `git diff --check`：通过。
4. 主仓 API `http://127.0.0.1:3001/api/v1/health` HTTP 200；health smoke 确认 `hasPromotion=true`、`productionReady=false`、`runtimeEnforced=4`、`realPermissionBackend=1`、`completeDataScopeEnforcement=1`、`foundationAuditLog=1`。
5. 主仓 `main...origin/main [ahead 112]`，未 push。

2026-07-06 16:39 CST API 下一包派工补充：

| 负责人 | 下一任务包 | 验收点 |
| --- | --- | --- |
| 小习 | `API-RBAC-RUNTIME-PROMOTION-GUARD-PACK-01` | 从最新 `main` 新分支；一次做 3 件：真实 policy source 后端接口契约/adapter smoke、data scope route promotion guard、foundation audit-log writer runtime action coverage smoke；不得接真实密钥/外部服务，不得把 `productionReady` 改 true，不得提升 route `runtimeEnforced`，完成前更新 API handoff/current-snapshot 并跑完整 API 门禁。 |

2026-07-06 16:43 CST 平台/企业/小程序补合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小毛 | `ADMIN-RBAC-ACTION-RESULT-CONSUMPTION-GUARD-PACK-01` | 已合入 `053a5ab`：平台审核中心/线索池 action result consumption guard 已落，页面只消费 `actionExecuted/safeMessage/disabledReason/refreshNeeded` 等稳定字段；settings/logs/configs/risk 仍不得误报生产闭环。 |
| 小蒋 | `ENTERPRISE-RBAC-ACTION-RESULT-CONSUMPTION-GUARD-PACK-01` | 已合入 `1742ea7`：企业 jobs/applications/interviews action result consumption guard 与 `refreshNeeded/actionExecuted` 语义矩阵已落；不改变 UI/API 契约，不伪造成功。 |
| 小邓 | `MP-MATERIAL-SESSION-UX-SMOKE-GUARD-PACK-01` | 已合入 `2f1af78`：小程序 candidate session failed UX、material view/upload failed UX source guard 已落；主仓小程序预览刷新到 `2026-07-06 16:42:54 CST`。 |

本轮三端合后验证：

1. `@nuanyi/admin-web typecheck/lint/build`：通过。
2. `@nuanyi/enterprise-web typecheck/lint/build`：通过。
3. 全量 `apps/mp/scripts/verify-miniapp-*`、`@nuanyi/mp lint/typecheck/build/build:mp-weixin`：通过；Sass legacy JS API warning 仍为既有非阻断。
4. `git diff --check`：通过；API `http://127.0.0.1:3001/api/v1/health` HTTP 200。
5. 主仓 `main...origin/main [ahead 120]`，未 push。

2026-07-06 16:44 CST 平台/企业/小程序下一包派工补充：

| 负责人 | 下一任务包 | 验收点 |
| --- | --- | --- |
| 小毛 | `ADMIN-RBAC-RUNTIME-ACTION-SMOKE-PACK-01` | 从最新 `main` 新分支；一次做 3 件：审核中心 action result runtime smoke、线索池刷新/失败态 smoke、logs/configs/risk 防误报验收矩阵；不接真实权限后端、不伪造 audit-log 生产完成。 |
| 小蒋 | `ENTERPRISE-RBAC-RUNTIME-ACTION-SMOKE-PACK-01` | 从最新 `main` 新分支；一次做 3 件：jobs/applications/interviews runtime action feedback smoke、session/no-permission failure UX、settings RBAC 非生产边界；不新增权限码/DTO/状态，不改 API。 |
| 小邓 | `MP-MATERIAL-SESSION-RUNTIME-SMOKE-PACK-01` | 从最新 `main` 新分支；一次做 3 件：本人态 401/403 runtime copy smoke、材料上传/查看失败运行态 guard、预览 evidence；不接真实微信登录/OSS 密钥，不新增权限码。 |

2026-07-06 17:42 CST 平台/小程序补合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小毛 | `ADMIN-RBAC-REAL-CONSUMPTION-SMOKE-PACK-02` | 已合入 `eb659cf`：平台 real action result runtime smoke guard 已落，覆盖三审核页、线索池 action result、刷新/失败态、auditEvidenceSummary 安全展示边界；不接真实权限后端、不伪造 foundation audit-log 生产闭环。 |
| 小邓 | `MP-LOGIN-MATERIAL-RUNTIME-CONSUMPTION-SMOKE-PACK-02` | 已合入 `101fd99`：小程序 real login provider consumption smoke 与 material provider runtime failure/access smoke 已落；默认仍 dev-header/dev provider，不接真实微信登录或 OSS 密钥；主仓小程序预览刷新到 `2026-07-06 17:42:29 CST`。 |

本轮平台/小程序合后验证：

1. `@nuanyi/admin-web typecheck/lint/build`：通过。
2. 全量 `apps/mp/scripts/verify-miniapp-*`、`@nuanyi/mp lint/typecheck/build/build:mp-weixin`：通过；Sass legacy JS API warning 仍为既有非阻断。
3. `git diff --check`：通过。
4. 主仓 `main...origin/main [ahead 158]`，未 push。

2026-07-06 17:45 CST 停滞处理与下一包派工：

| 负责人 | 下一任务包 | 验收点 |
| --- | --- | --- |
| 小习 | 继续 `API-RBAC-RUNTIME-ENFORCEMENT-CUT-PACK-02` | 已按用户反馈停滞处理催继续当前包：一次完成 admin disability read runtime enforcement cut、managed config runtime evidence、audit writer event smoke；不派新 API 包，完成后再 CR。 |
| 小蒋 | 继续 `ENTERPRISE-RBAC-RUNTIME-ENFORCEMENT-READINESS-PACK-03` | 已按用户反馈停滞处理催继续当前包：一次完成 enterprise runtime enforcement consumption matrix、no-permission/session-expired action UX smoke、production truth handoff；不派新企业端包，完成后再 CR。 |
| 小毛 | `ADMIN-INTERVIEW-MODULE-FOUNDATION-PACK-01` | 从最新 `main` 新分支；一次做 3 件：平台面试列表/详情页面壳与 adapter seam、面试状态/action result/dataScope 安全 view model guard、logs/settings/risk 非生产误报边界；不改 API/shared-kernel，不伪造面试生产闭环。 |
| 小邓 | `MP-JOB_EXPECTATION-MODULE-SEAM-PACK-01` | 从最新 `main` 新分支；一次做 3 件：求职期望页面/表单与 adapter seam、期望职位/城市/薪资/到岗时间/就业支持字段 guard、预览 evidence + 与平台/企业 RBAC 隔离；不接推荐算法，不新增权限码。 |

2026-07-06 17:50 CST 企业端补合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小蒋 | `ENTERPRISE-RBAC-RUNTIME-ENFORCEMENT-READINESS-PACK-03` | 已合入 `1a91c58`：企业端 runtime enforcement readiness source guard 已落，覆盖 `/jobs`、`/applications`、`/interviews`、`/settings/accounts`、`/settings/roles`；仍只声明消费位/guard/type seam，不等于生产 RBAC 全量完成或投递/面试完整生产闭环。 |

企业端合后验证：

1. `@nuanyi/enterprise-web typecheck/lint/build`：通过。
2. `git diff --check`：通过。
3. 主仓 `main...origin/main [ahead 161]`，未 push。

## 5. 硬门禁

### 5.1 公共底座

涉及以下任一项，必须先走公共底座判断：

1. 共享状态、枚举、权限码、按钮权限、菜单权限、数据范围。
2. DTO、查询参数、接口响应结构。
3. 审核、投递、面试、线索、风控、平台代录、消息、待办流程。
4. 操作日志、状态历史、文件材料、系统配置、字典枚举。

默认落点：

| 类型 | 落点 |
| --- | --- |
| 稳定状态、枚举、权限码、DTO 契约 | `packages/shared-kernel` |
| 后台基础设施 | `services/api/src/modules/foundation` 或当前 API 对应 foundation 模块 |
| 招聘领域规则 | API domain 模块 |
| 三端接口编排 | API apps/BFF 模块 |

### 5.2 Handoff

任何端声明完成前，必须先更新自己的 handoff。老梁不替端会话补写端内 handoff。

完成判断必须同时满足：

1. 代码改动和 handoff 一致。
2. handoff 写清验证命令、风险、未完成事项。
3. handoff 写清是否触碰 shared-kernel/API/其他端。
4. 必要验证通过；无法验证必须写原因。

### 5.3 测试地址

用户索要测试地址前，对应端必须：

1. 检查目标端口有服务监听。
2. 服务未启动则先启动。
3. 修改过路由、环境变量、API 代理、`next.config.ts` 后必须重启服务。
4. 检查页面 HTTP 状态不是 404/500。
5. 若依赖 API，确认 API 已启动或明确说明预期失败。

未完成上述检查，不允许只回复 URL。

## 5.4 后续任务池

| 任务 | 优先级 | 说明 |
| --- | --- | --- |
| `LEAD-COMPLETION-REASON-DISPLAY-01` | 低 | 投递线索池状态仍只保留 `已完单`；完单原因单独存储。后续展示层按原因拼接为“已完单-已匹配成功”“已完单-取消匹配”等，不把每个完单原因拆成独立状态。 |
| `ALIYUN-CONTACT-CENTER-RESULT-SYNC-01` | 低 | 接入阿里云云联络中心后，再根据通话/外呼结果识别“已联系、未接通、拒接”等联系结果。MVP 阶段联系结果由平台运营/客服人工跟进记录表达，不进入线索状态机。 |
| `DISABILITY-CERTIFICATION-REAL-AUDIT-01` | 高 | 简历 P0 完成后启动。先做 API/shared-kernel 残疾人认证审核契约、材料访问、状态历史、操作日志和权限；再接平台端真实列表/详情/日志/审核动作。 |
| `API-POSTGRES-MIGRATION-REPLAY-VERIFY-01` | 中 | 已补 Job/job audit migration history 和顺序合同测试；有真实 Postgres/CI 后再执行完整空库 `prisma migrate deploy` 重放，并按目标库现状记录 baseline/resolved 策略。 |

## 5.5 当前收口记录

2026-07-03 简历 MVP 冻结闸口已完成四端集成：

1. API：`620f82f test(api): freeze resume mvp boundaries`，主集成 `7c11715 merge: api resume mvp freeze gate`。
2. 企业端：`ec7ba80 test(enterprise-web): freeze resume mvp boundaries`，主集成 `ecd657b merge: enterprise resume mvp freeze gate`。
3. 平台端：`6fc79f4 test(admin-web): freeze lead pool mvp boundaries`，主集成 `e20ebee merge: admin resume mvp freeze gate`。
4. 小程序：`91e1872 test(mp): freeze resume mvp boundaries`，主集成 `06f6643 merge: mp resume mvp freeze gate`。

集成后验证已通过：API test/typecheck/lint/build 与新增 freeze guard，企业端 typecheck/lint/build，平台端 typecheck/lint/build，小程序 source guards/lint/typecheck/build/build:mp-weixin，`git diff --check`。

当前判断：简历 MVP P0 阻断为 0，可切换到 `DISABILITY-CERTIFICATION-REAL-AUDIT-01`。本地 `main` 领先 `origin/main`，下一步需要完成组长文档提交、必要服务刷新和 push。

2026-07-03 残疾人认证真实接入第一批已合入本地 `main`：

1. API：`0247dde feat(api): add disability certification audit contract`，主集成 `41827ae merge: api disability certification audit contract`。已补 shared-kernel 残疾证审核 DTO、平台审核列表/详情/通过/驳回/日志/状态历史 API、contract test；当前仍为 in-memory/dev repository。
2. 平台端：`420f0c1 refactor(admin-web): prepare disability audit shell for real api`，主集成 `ae7df2e merge: admin disability audit shell ready`。已收敛残疾证审核页展示配置、材料/日志/底部操作区和集中 policy；仍未接真实 API wiring。
3. 主仓服务已刷新：API `http://127.0.0.1:3001` PID `91774`，`/api/v1/health` 和 `/api/v1/admin/disability-certification-audit-tasks` HTTP 200；平台端 `http://127.0.0.1:3003` PID `97226`，`/audit/disability-certifications`、`/audit/job-postings`、`/audit/company-onboarding`、`/leads` HTTP 200。
4. 下一步顺序：API 先补小程序求职者侧残疾人认证 current/submit/resubmit 契约；平台端再基于已合入的审核 API 做真实 adapter wiring，不得在页面直连 API 或自造 DTO。

2026-07-03 职位验收修复批次已合入本地 `main`：

1. API：`490e190 fix(api): show approved jobs in miniapp`，主集成 `200664f merge: api approved jobs visible in miniapp`。审核通过职位进入小程序公开职位流；平台审核任务仍保留 `approved`，小程序公开 DTO 投影为 `published`。
2. 小程序：`657e698 fix(mp): trust job api mapper output`、`36567b1 fix(mp): set miniapp api base for preview`，主集成 `794c8f2 merge: mp job api linkage`。职位列表不再在 adapter 二次过滤 mapper 输出；微信预览默认 API base 为 `http://127.0.0.1:3001`。
3. 企业端：`2052b3f fix(enterprise-web): gate job publishing by certification profile`，主集成 `55f8977 merge: enterprise job publish certification gate`。职位发布入口和直达页改读企业认证资料 adapter，不再靠默认开发 session 放行。
4. 平台端：`6d4b3f4`、`9142d2d`、`1b14b92` 及 handoff 记录提交，主集成 `3837e88 merge: admin audit approve confirmations`。职位发布审核和企业入驻审核“通过”统一改为居中确认，避免锚点型 Popconfirm 漂移。
5. 集成后验证已通过：`@nuanyi/shared-kernel typecheck/lint/build`、`@nuanyi/api test/typecheck/lint/build`、`pnpm --filter @nuanyi/api exec tsx test/job-posting-flow.test.ts`、小程序职位 API source/mapper guard、`@nuanyi/mp lint/typecheck/build/build:mp-weixin`、`@nuanyi/enterprise-web typecheck/lint/build`、`@nuanyi/admin-web typecheck/lint/build`、`git diff --check`。小程序构建仍有既有 Sass legacy JS API deprecation warning，未阻断。
6. 主仓服务已刷新：API `http://127.0.0.1:3001` PID `81053`，`/api/v1/health` HTTP 200 且 `ok=true`；企业端 `http://127.0.0.1:3002` PID `81151`，`/company`、`/jobs`、`/jobs/new`、`/applications`、`/interviews` HTTP 200；平台端 `http://127.0.0.1:3003` PID `80484`，`/audit/job-postings`、`/audit/company-onboarding`、`/audit/disability-certifications`、`/leads`、`/settings/configs` HTTP 200。HTTP 纵向 smoke 通过：企业创建职位、提交审核、平台审核通过后，小程序列表出现同一职位且详情 `status=published`。小程序预览产物确认 `MP_API_BASE_URL=\"http://127.0.0.1:3001\"`。

2026-07-05 残疾人认证真实流收口批次已合入本地 `main`：

1. API：`2045176 merge: api disability certification closeout`。已补小程序 current/resubmit 契约、`canResubmit/resubmitMessage`、材料受控访问 dev safe URL provider、upload preparation 与 dev upload endpoint；真实 OSS safe URL、真实 session/RBAC/data scope 仍为后续债务。
2. 小程序：`0e4ad92 merge: mp disability certification real flow`。已接上传准备态/dev upload seam、`canResubmit` mapper 消费、安全材料摘要与 miniapp 受控材料查看 request；微信预览目录已刷新到主仓 `apps/mp/dist/build/mp-weixin`。
3. 平台端：`bb24a24 merge: admin disability certification real audit`。残疾证审核列表、详情、日志、通过/驳回继续走真实 adapter；材料查看改为 admin-web 同源 open route 代理携带 admin header 调 API 受控 route，页面不暴露裸存储字段。
4. 合入后验证已通过：`@nuanyi/admin-web typecheck/lint/build`、`git diff --check`。此前 API/shared-kernel 与小程序对应分支验证已由各端 handoff 记录并在主仓合入前复核。
5. 主仓平台端已刷新：`http://127.0.0.1:3003` PID `41188`，`/audit/disability-certifications`、`/audit/job-postings`、`/audit/company-onboarding`、`/leads` 均 HTTP 200。当前 `main` 仍仅本地领先，不 push。

2026-07-06 RBAC-P0 第三批 diagnostics / safe boundary 已合入本地 `main`：

1. API：`260302e merge: api rbac diagnostics scope observability`。已补 `rbac.routePermissionMetadata` foundation diagnostics，只输出 route count、surface/dataScope/runtimeEnforced 汇总，不泄露权限码、角色映射、token/session raw；明确 `productionReady=false`。
2. 平台端：`85853c2 merge: admin rbac diagnostics safe consumption`。已锁住平台页面 TSX 不直接消费 diagnostics `permissions/roles/dataScope/internalRoleMap` 或 raw backend error；正式 RBAC 只能从 adapter/view model/facade 消费稳定业务字段。
3. 企业端：`ad150bc merge: enterprise rbac safe error boundaries`。已把职位 API 未识别错误收口为安全中文文案，并锁住 jobs/applications/interviews/settings 页面不得直接判断 401/403/statusCode/raw backend/internal 字段。
4. 小程序：`96eeff4 merge: mp session provider swap readiness`。已锁住未来真实 session provider 替换只能发生在 provider/adapter seam，页面/组件不得新增 login/header/session/userId/401/403/RBAC/权限码判断。
5. 合入后验证已通过：API 目标 contract 与 `@nuanyi/api test/typecheck/lint/build`，平台端 `@nuanyi/admin-web typecheck/lint/build`，企业端 `@nuanyi/enterprise-web typecheck/lint/build`，小程序全量 `verify-miniapp-*` 与 `@nuanyi/mp lint/typecheck/build/build:mp-weixin`，以及 `git diff --check`。小程序仍有既有 Sass legacy JS API warning，未阻断；主仓预览目录 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-06 10:40:44 CST`。
6. 当前主仓 `main...origin/main [ahead 39]`，未 push。残疾人认证 MVP 真实链路已收口；剩余硬缺口仍是生产化：真实 OSS/upload token/material session、真实 session/RBAC/data scope、admin reviewer data scope。

2026-07-06 RBAC-P0 第四批 runtime gap matrix / copy guard 已合入本地 `main`：

1. API：`d1c2fc2 merge: api rbac runtime enforcement gap matrix`。已补 `runtimeEnforcedGapMatrix` / `gapCategoryCounts` diagnostics，继续只输出 count/category；四个 admin 写入口为 runtime enforced，其余未强拦 route 保持 degraded / `productionReady=false`，不泄露 route key、权限码、角色映射或 session raw。
2. 平台端：`23ce7c3 merge: admin rbac runtime gap copy guards`。已锁住审核中心、线索池、settings/logs/configs 不展示 diagnostics/runtimeEnforced/productionReady/gapMatrix 等工程词，页面 TSX 不用 diagnostics 控制按钮。
3. 企业端：`131cae7 merge: enterprise rbac runtime gap copy guards`。已锁住 jobs/applications/interviews/settings 的失败态/空态/toast 和页面源码边界，不暴露 runtime gap、diagnostics、raw status/internal 字段。
4. 小程序：`6263168 merge: mp rbac runtime gap user copy guards`。已锁住简历、投递、面试、残疾人认证、材料查看用户文案和页面边界，不展示 diagnostics/runtimeEnforced/productionReady/permissionCode/session/token/statusCode/raw backend，不消费平台/企业 RBAC/dataScope/gapMatrix。
5. 合入前和合入后均复跑通过：API 目标 contract 与 `@nuanyi/api test/typecheck/lint/build`，平台端 `@nuanyi/admin-web typecheck/lint/build`，企业端 `@nuanyi/enterprise-web typecheck/lint/build`，小程序全量 `verify-miniapp-*` 与 `@nuanyi/mp lint/typecheck/build/build:mp-weixin`，以及 `git diff --check`。小程序仍有既有 Sass legacy JS API warning，未阻断；主仓预览目录 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-06 10:59:31 CST`。
6. 当前主仓 `main...origin/main [ahead 49]`，未 push。残疾人认证 MVP 真实链路已收口；RBAC 仍不是全量生产完成，硬缺口为真实 session/permission source、真实 data scope query enforcement、admin reviewer data scope、真实 OSS/upload token/material session。

2026-07-06 RBAC-P0 第五批 admin read candidate / action view model / real login provider readiness 已合入本地 `main`：

1. API：`cacb365 merge: api rbac admin runtime read enforcement candidates`。admin 残疾证 read family 进入 `candidate`，但仍不标 `runtimeEnforced=true`；material open route family 继续以 blocked/degraded count 表达，diagnostics 只输出 stage/readiness 汇总。
2. 平台端：`8d3bad6 merge: admin rbac action view model guards`。已锁住审核中心、线索池、settings 动作按钮未来 RBAC 字段只能在 adapter/view model/facade 消费，不进页面 TSX，不根据 diagnostics/gapMatrix 控制按钮。
3. 企业端：`219a333 merge: enterprise rbac action view model guards`。已锁住 jobs/applications/interviews/settings 动作 view model 输入边界；未来 `availableActions/disabledReason/permissions/dataScope` 只替换 adapter/facade 输入，不在页面推导权限。
4. 小程序：`88fe7fa merge: mp real login provider readiness guards`。已锁住真实微信登录细节只能进入 `miniapp-session` provider 或 adapter seam；页面/组件/业务 mapper 不持有 `code/sessionKey/openId/unionId` 等登录态细节。
5. 合入前和合入后均复跑通过：API 目标 contract 与 `@nuanyi/api test/typecheck/lint/build`，平台端 `@nuanyi/admin-web typecheck/lint/build`，企业端 `@nuanyi/enterprise-web typecheck/lint/build`，小程序全量 `verify-miniapp-*` 与 `@nuanyi/mp lint/typecheck/build/build:mp-weixin`，以及 `git diff --check`。小程序仍有既有 Sass legacy JS API warning，未阻断；主仓预览目录 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-06 11:13:03 CST`。
6. 当前主仓 `main...origin/main [ahead 9]`，未 push。残疾人认证 MVP 真实链路已收口；RBAC 仍不是全量生产完成，硬缺口为真实 session/permission source、真实 data scope query enforcement、admin reviewer data scope、真实 OSS/upload token/material session。

2026-07-06 RBAC-P0 第六批 admin read promotion preflight / adapter facade preflight 已合入本地 `main`：

1. API：`016054c merge: api rbac admin read promotion preflight`。已补 admin 残疾证 read family 从 candidate 升级到 runtime enforced 前的 required/satisfied/blocker 证据汇总；当前 blockers 为 real session source、reviewer data scope、scoped read query，仍不升 `runtimeEnforced=true`。
2. 平台端：`b53e141 merge: admin rbac adapter view model preflight`。已锁住审核中心、线索池、settings 未来 `availableActions/disabledReason/dataScope` 只能在 adapter/view model/facade 消费，不进页面 TSX。
3. 企业端：`3c04025 merge: enterprise rbac adapter facade preflight`。已锁住 jobs/applications/interviews/settings 的 adapter/mapper/facade 是未来权限字段入口，页面只消费整理后的 view model。
4. 小程序：`24b8d22 merge: mp real login provider contract preflight`。已补真实微信登录 provider contract preflight，`uni.login/wx.login/code/sessionKey/openId/unionId` 仍只能进入 `miniapp-session` provider 或 adapter seam。
5. 合入前和合入后均复跑通过：API 目标 contract 与 `@nuanyi/api test/typecheck/lint/build`，平台端 `@nuanyi/admin-web typecheck/lint/build`，企业端 `@nuanyi/enterprise-web typecheck/lint/build`，小程序全量 `verify-miniapp-*` 与 `@nuanyi/mp lint/typecheck/build/build:mp-weixin`，以及 `git diff --check`。小程序仍有既有 Sass legacy JS API warning，未阻断。
6. 当前主仓 `main...origin/main [ahead 19]`，未 push。RBAC 仍不是全量生产完成，下一批优先收真实 session/permission source、reviewer data scope、scoped read query、真实 OSS/upload token/material session。

2026-07-06 RBAC-P0 第七批 admin read scope seam / scoped field guards 已合入本地 `main`：

1. API：`9d024bd merge: api admin disability read scope seam`。admin 残疾证 read list/detail/logs/status-history 已接 route permission、reviewer scope 和 scoped query seam；`reviewerDataScope/scopedReadQuery` 已从 promotion blocker 移入 satisfied。read family 仍保持 candidate，不升 `runtimeEnforced=true`，`productionReady=false`。
2. 平台端：`bc57cbb merge: admin scoped read rbac preflight`。已锁住审核中心和线索池未来 scoped read/dataScope/reviewerScope 字段只能在 adapter/view model/facade 消费，不进页面 TSX，不用 diagnostics 控列表或按钮。
3. 企业端：`836a0f9 merge: enterprise scoped rbac facade preflight`。已锁住 `/jobs`、`/applications`、`/interviews`、`/settings/accounts`、`/settings/roles` 未来 `scopedRead/dataScope/reviewerScope/availableActions/disabledReason` 只进入 adapter/facade/view model，页面不推导权限。
4. 小程序：`caabb54 merge: mp scoped rbac copy boundary`。已锁住简历、投递、面试、残疾人认证、材料查看页面/组件/业务 mapper 不消费平台/企业 scoped RBAC 字段，不把 API RBAC scoped 字段当小程序业务状态。
5. 合入前 CR 未发现全量裸读回退：API read family 均先 resolve admin session、assert route permission，再按 reviewer scope 查询；前端三条均为 guard/docs，不改 runtime UI 行为。
6. 合后复跑通过：API `foundation-diagnostics-contract`、`rbac-session-seam-contract`、`disability-certification-production-guard`、`disability-certification-audit-contract`、`disability-certification-prisma-contract`、`@nuanyi/api test/typecheck/lint/build`，平台端 `@nuanyi/admin-web typecheck/lint/build`，企业端 `@nuanyi/enterprise-web typecheck/lint/build`，小程序全量 `verify-miniapp-*` 与 `@nuanyi/mp lint/typecheck/build/build:mp-weixin`，以及 `git diff --check`。小程序仍有既有 Sass legacy JS API warning，未阻断；主仓预览目录 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-06 11:49:54 CST`。
7. 主仓 API 已重启到 `http://127.0.0.1:3001`，PID `80515`，`/api/v1/health` HTTP 200 且 `ok=true`。health 中 `adminReadPromotionPreflight.blockerCounts` 当前只剩 `realSessionSource: 1`；`materialAccess.provider.productionReady=false`。
8. RBAC 仍不是全量生产完成，硬缺口收敛为真实 session/permission source；真实 OSS safe URL、upload token、material session 仍为生产化债务。

2026-07-06 12:20 CST 巡查后追加派工：

1. API：`API-RBAC-REAL-SESSION-SOURCE-RUNTIME-01` 仍在进行中，当前分支有未提交 runtime 改动；已催办继续完成，不允许切新分支或叠新任务。
2. 平台端：已派 `ADMIN-MVP-FLOW-TRUTH-GATE-01`，从最新 main 新分支复查审核中心/线索池真实完成度和误报 guard。
3. 企业端：已派 `ENTERPRISE-APPLICATION-INTERVIEW-TRUTH-GATE-01`，从最新 main 新分支复查 `/applications`、`/interviews` 真实动作与准备态边界。
4. 小程序：已派 `MP-APPLICATION-INTERVIEW-TRUTH-GATE-01`，从最新 main 新分支复查投递/面试真实 API、fallback/fixture 与 readiness 边界，并刷新预览产物。
5. 当前事实：投递/面试不能称完整模块完成；已有的是切片、页面、adapter、部分 read/write seam 和 guard。企业投递动作、面试动作、平台线索动作写事务、真实 session/RBAC 仍是后续硬缺口。

2026-07-06 12:45 CST 平台/小程序 truth gate 合入与继续派工：

1. 平台端：`86a0e9b test(admin-web): guard mvp flow truth status` 与 `f19a00e docs(admin-web): record mvp flow truth gate status` 已合入主仓；merge commits 为 `6c5b9a8`、`8233478`。
2. 小程序：`5fadcec test(mp): guard application interview truth gate` 已合入主仓；merge commit 为 `f0a126a`。
3. 合后验证通过：`@nuanyi/admin-web typecheck/lint/build`、小程序全量 `verify-miniapp-*`、`@nuanyi/mp lint/typecheck/build/build:mp-weixin`、`git diff --check`。小程序仍有既有 Sass legacy JS API warning，未阻断；主仓预览目录生成时间 `2026-07-06 12:42:09 CST`。
4. 已继续派平台端 `ADMIN-MVP-MODULE-STATUS-MATRIX-01` 和小程序 `MP-MVP-MODULE-STATUS-MATRIX-01`；API 与企业端仍在进行中，不叠新任务。

2026-07-06 13:50 CST 三端 action/write guard 合入：

1. 平台端：`cabcd6c test(admin-web): guard lead write action consumption` 与 `b4a32be docs(admin-web): record lead write action consumption` 已合入主仓；merge commit 为 `a35d060 merge: admin lead write action consumption guard`。
2. 企业端：`1b77e43 test(enterprise-web): guard application interview write actions` 已合入主仓；merge commit 为 `811a208 merge: enterprise application interview write action guards`。
3. 小程序：`c202391 test(mp): guard application interview action results` 已合入主仓；merge commit 为 `16304d6 merge: mp application interview action result guards`。
4. 合后验证通过：`@nuanyi/admin-web typecheck/lint/build`、`@nuanyi/enterprise-web typecheck/lint/build`、小程序全量 `verify-miniapp-*`、`@nuanyi/mp lint/typecheck/build/build:mp-weixin`、`git diff --check`。小程序仍有既有 Sass legacy JS API warning，未阻断；主仓预览目录生成时间 `2026-07-06 13:49:55 CST`。
5. 本批只改 source guard 和端内交接文档，不改运行时 UI/路由/adapter 请求；主测服务无需重启。API `API-APPLICATION-INTERVIEW-LEAD-WRITE-UOW-01` 仍在 active/inProgress 且 dirty，未合入，等待小习完成 handoff、验证和 commit 后再 CR。

2026-07-06 14:15 CST API 写事务 UOW 与三端 readiness 合入：

1. API：`fd2813e feat(api): add resume lead write uow contracts` 已合入主仓；merge commit 为 `e4048f8 merge: api resume lead write uow contracts`。企业/小程序面试状态转换和平台线索 assign/follow/complete 写路径已接 Prisma write UOW seam；失败向上抛出，不伪成功。再次邀约仍未进入真实 Prisma UOW。
2. 平台端：`9751d83 test(admin-web): guard lead uow consumption readiness` 与 `2459b9a docs(admin-web): record lead uow readiness` 已合入主仓；merge commit 为 `707a0b2 merge: admin lead uow consumption readiness`。
3. 企业端：`d15a0c4 test(enterprise-web): guard uow action refresh readiness` 已合入主仓；merge commit 为 `094f891 merge: enterprise uow action refresh readiness`。
4. 小程序：`0128bd9 test(mp): guard action refresh readiness` 已合入主仓；merge commit 为 `79e6727 merge: mp action refresh readiness`。
5. 合后验证通过：API `resume-lead-prisma-write-contract`、`resume-lead-domain-structure-guard`、`resume-lead-contract`、`rbac-session-seam-contract`、`@nuanyi/api test/typecheck/lint/build`；平台端 `@nuanyi/admin-web typecheck/lint/build`；企业端 `@nuanyi/enterprise-web typecheck/lint/build`；小程序全量 `verify-miniapp-*`、`@nuanyi/mp lint/typecheck/build/build:mp-weixin`；`git diff --check`。小程序仍有既有 Sass legacy JS API warning，未阻断。
6. 主仓 API 已从当前 `main` 重启到 `http://127.0.0.1:3001`，PID `97853`，`/api/v1/health` HTTP 200。平台线索 dev/memory HTTP smoke 通过：`lead-demo-1` detail 200，assign/follow/complete 均 201，状态依次为 `pending_follow`、`following`、`completed`。小程序主仓预览目录生成时间 `2026-07-06 14:15:16 CST`。
7. 当前 `main...origin/main [ahead 36]`，未 push。投递/面试/线索仍只能说已有切片、页面、adapter、read/write seam 和 guard，不声明生产闭环完整完成；硬缺口仍是真实外部 session/permission source、完整 data scope、真实 OSS/upload token/material session、再次邀约 UOW 和真实 Postgres 迁移重放。

2026-07-06 14:20 CST 下一轮派工准备：

1. 小习：`API-REINVITE-UOW-AND-RBAC-GAP-CUT-01`，从最新 `main` 新分支；优先二选一做小切片：再次邀约真实 Prisma UOW，或 admin read/write route 从 candidate 到 runtime enforced 的真实 session/data scope 证据；不得宣称 RBAC 全量生产完成。
2. 小毛：`ADMIN-LEAD-UOW-SMOKE-AUDIT-GAP-01`，从最新 `main` 新分支；补线索 assign/follow/complete 写动作的页面 smoke 清单、审计/日志缺口说明和 guard，仍不在页面消费 diagnostics/权限码。
3. 小蒋：`ENTERPRISE-ACTION-UOW-SMOKE-CHECKLIST-01`，从最新 `main` 新分支；补 applications/interviews 写动作成功后刷新、失败安全文案和验收清单 guard，只消费 adapter/action helper result。
4. 小邓：`MP-ACTION-UOW-SMOKE-CHECKLIST-01`，从最新 `main` 新分支；补投递 create、面试接受/拒绝动作后刷新 smoke/预览清单，真实登录仍只在 provider/adapter seam。

2026-07-06 14:37 CST UOW smoke checklist 与 API 再次邀约 UOW 合入：

1. 平台端：`5e436be test(admin-web): guard lead uow smoke audit gap` 与 `2896aa0 docs(admin-web): record lead uow smoke audit gap` 已合入主仓；merge commit 为 `b830f56 merge: admin lead uow smoke audit gap`。本批只补平台线索 assign/follow/complete smoke 清单与审计/日志缺口 guard，不改 runtime。
2. 企业端：`ef2a6e7 test(enterprise-web): guard action uow smoke checklist` 已合入主仓；merge commit 为 `aeea65d merge: enterprise action uow smoke checklist`。本批只补 applications/interviews 写动作 smoke 清单与安全文案/刷新边界 guard，不改 runtime。
3. 小程序：`d20b5b7 test(mp): guard action uow smoke checklist` 已合入主仓；merge commit 为 `d5b04ec merge: mp action uow smoke checklist`。合后主仓复跑全量 `verify-miniapp-*`、`@nuanyi/mp lint/typecheck/build/build:mp-weixin`、`git diff --check` 通过；小程序 Sass legacy JS API warning 为既有非阻断，预览目录生成时间 `2026-07-06 14:31:25 CST`。
4. API：`8ef1392 feat(api): add reinvite write uow seam` 已合入主仓；merge commit 为 `ea2a63c merge: api reinvite write uow seam`。再次邀约已接入真实 Prisma write UOW seam，旧面试通过后再次邀约会创建新的 `pending_confirmation` 面试并复用既有 application/status history/lead sync/interview/history 写事务；仍不声明生产闭环完成。
5. API 合后验证通过：`resume-lead-prisma-write-contract`、`resume-lead-interview-contract`、`resume-lead-domain-structure-guard`、`@nuanyi/api test/typecheck/lint/build`、`git diff --check`。
6. 主仓 API 已从当前 `main` 重启到 `http://127.0.0.1:3001`，PID `99079`，`/api/v1/health` HTTP 200。reinvite runtime smoke 通过：首轮面试 `passed`，再次邀约接口 HTTP 201，新面试状态 `pending_confirmation`。
7. 当前 `main...origin/main [ahead 46]`，未 push。当前四个长期工位均 idle/clean，可以立即派下一刀。硬缺口仍是真实外部 session/permission source、完整 data scope、foundation audit-log、真实 OSS/upload token/material session、真实 Postgres 迁移重放。

2026-07-06 14:56 CST RBAC permission source preflight 与三端 reinvite/readiness guard 合入：

1. 平台端：`28739be test(admin-web): guard rbac permission source smoke matrix` 与 `98a615b docs(admin-web): record rbac permission source smoke matrix` 已合入主仓；merge commit 为 `f029e89 merge: admin rbac permission source smoke matrix`。本批只补真实 permission source 合入前的 smoke matrix/source guard，不改 runtime。
2. 企业端：`7a0ff24 test(enterprise-web): guard reinvite smoke consumption` 已合入主仓；merge commit 为 `a5bed88 merge: enterprise reinvite smoke consumption`。本批只补 `/interviews` 再次邀约消费边界 guard/docs，不改 runtime。
3. 小程序：`362c520 test(mp): guard reinvite readiness copy` 已合入主仓；merge commit 为 `d43b28e merge: mp reinvite readiness copy guard`。本批只补再次邀约后的 `pending_confirmation` 面试读路径/copy guard，不新增再次邀约发起入口。
4. API：`0193c77 test(api): add real permission source preflight` 已合入主仓；merge commit 为 `f28ae06 merge: api rbac permission source preflight`。本批新增 health-safe `rbac.routePermissionMetadata.details.realPermissionSourcePreflight`，明确 real session source 不等于 production RBAC policy source；当前 `productionReady=false`、`policySource=0`、`blockerCounts.realPermissionSource=1`。
5. 合后验证通过：API `foundation-diagnostics-contract`、`rbac-session-seam-contract`、`disability-certification-production-guard`、`@nuanyi/api test/typecheck/lint/build`；平台端 `@nuanyi/admin-web typecheck/lint/build`；企业端 `@nuanyi/enterprise-web typecheck/lint/build`；小程序全量 `verify-miniapp-*`、`@nuanyi/mp lint/typecheck/build/build:mp-weixin`；最终 `git diff --check`。小程序 Sass legacy JS API warning 仍为既有非阻断，预览目录生成时间 `2026-07-06 14:52:24 CST`。
6. 主仓 API 已从当前 `main` 重启到 `http://127.0.0.1:3001`，PID `47439`，`/api/v1/health` HTTP 200。health smoke 确认 `realPermissionSourcePreflight.productionReady=false`、`evidenceCounts.policySource=0`、`blockerCounts.realPermissionSource=1`，敏感字段泄露列表为空。
7. 当前 `main...origin/main [ahead 56]`，未 push。当前四个长期工位均 idle/clean，需要继续派下一刀。硬缺口仍是真实 production RBAC policy source、真实外部 session provider、完整 data scope、foundation audit-log、真实 OSS/upload token/material session、真实 Postgres 迁移重放。

2026-07-06 16:56 CST RBAC runtime smoke 批次合入与继续派工：

1. API：`efe9add test(api): add rbac runtime promotion guards` 已合入主仓；merge commit 为 `3ea8369 merge: api rbac runtime promotion guards`。本批把 real permission source、data scope route promotion、audit-log action coverage 三类 runtime promotion guard 抽成 helper/contract；health-safe diagnostics 仍 `productionReady=false`、`runtimeEnforcedCounts.total=4`。
2. 平台端：`b8f0d1c test(admin-web): guard runtime action smoke paths` 与 `4f985ff docs(admin-web): fix runtime action smoke handoff status` 已合入主仓；merge commit 为 `169f981 merge: admin rbac runtime action smoke`。本批新增审核中心/线索池 runtime action smoke guard，不改运行时页面。
3. 企业端：`af96515 test(enterprise-web): guard runtime action smoke seams` 已合入主仓；merge commit 为 `e89be50 merge: enterprise rbac runtime action smoke`。本批新增 jobs/applications/interviews/settings runtime action feedback smoke guard，不新增权限码/DTO/状态。
4. 小程序：`f7d924e test(mp): guard material session runtime smoke` 已合入主仓；merge commit 为 `56bd7e4 merge: mp material session runtime smoke`。本批新增本人态 401/403 runtime copy 与材料上传/查看 runtime smoke guard，不接真实微信登录/OSS 密钥。
5. 合后验证通过：API `foundation-diagnostics-contract`、`rbac-session-seam-contract`、`disability-certification-production-guard`、`@nuanyi/api test/typecheck/lint/build`；平台端 `@nuanyi/admin-web typecheck/lint/build`；企业端 `@nuanyi/enterprise-web typecheck/lint/build`；小程序全量 `verify-miniapp-*`、`@nuanyi/mp lint/typecheck/build/build:mp-weixin`；最终 `git diff --check`。小程序 Sass legacy JS API warning 仍为既有非阻断，预览目录生成时间 `2026-07-06 16:55:27 CST`。
6. 主仓 API health smoke：`http://127.0.0.1:3001/api/v1/health` 返回健康响应；`rbac.routePermissionMetadata.productionReady=false`、`runtimeEnforced=4`、`realPermissionBackend=1`、`completeDataScopeEnforcement=1`、`foundationAuditLog=1`。RBAC 仍不是生产全量完成。
7. 当前 `main...origin/main [ahead 130]`，未 push。当前四个长期工位均 idle/clean，已准备继续派下一包：API `API-RBAC-PRODUCTION-READINESS-DELTA-PACK-01`、平台 `ADMIN-RBAC-PRODUCTION-READINESS-DELTA-PACK-01`、企业 `ENTERPRISE-RBAC-PRODUCTION-READINESS-DELTA-PACK-01`、小程序 `MP-WECHAT-MATERIAL-PRODUCTION-READINESS-DELTA-PACK-01`。

2026-07-06 17:13 CST 临时组长线程接管并合入 production readiness delta 批次：

1. 组长长线程 `019f3117-5de5-7ba0-ac11-f4358bb38e36` 在回应进度质疑时再次卡在 `active/inProgress`；本批由当前排障线程直接接管巡查/CR/合并，暂不再创建新的长跑组长线程。
2. API：`a402757 feat(api): add rbac production readiness deltas` 已合入主仓；merge commit 为 `f140dde merge: api rbac production readiness deltas`。本批补 production readiness deltas：managed policy config adapter、安全解析/错误 shape、route-level data scope delta guard、audit-log writer event envelope/checklist；仍保持 `productionReady=false`，不接真实外部服务/密钥，不提升 route runtime enforcement。
3. 平台端：`10fadca test(admin-web): guard rbac production readiness deltas` 与 `e6722dd docs(admin-web): fix production delta handoff status` 已合入主仓；merge commit 为 `cdd0648 merge: admin rbac production readiness deltas`。本批补审核中心/线索池/logs/configs/risk 的 production readiness delta guard，不改 runtime 页面。
4. 企业端：`7e14c2f test(enterprise-web): guard production readiness deltas` 已合入主仓；merge commit 为 `8f6ac03 merge: enterprise rbac production readiness deltas`。本批补 jobs/applications/interviews/settings 的 production readiness delta guard，不新增权限码/DTO/状态，不伪造成功。
5. 小程序：`65f8124 test(mp): guard wechat material production readiness delta` 已合入主仓；merge commit 为 `2a288a6 merge: mp wechat material production readiness deltas`。本批补真实微信登录 provider 与真实材料 upload/view provider 差距 guard，不接真实微信登录/OSS 密钥。
6. 合后验证通过：API 三个目标 contract、`@nuanyi/api test/typecheck/lint/build`；平台 `@nuanyi/admin-web typecheck/lint/build`；企业 `@nuanyi/enterprise-web typecheck/lint/build`；小程序全量 `apps/mp/scripts/verify-miniapp-*`、`@nuanyi/mp lint/typecheck/build/build:mp-weixin`；最终 `git diff --check`。小程序 Sass legacy JS API warning 仍为既有非阻断，主仓 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-06 17:12:58 CST`。
7. 当前 `main...origin/main [ahead 140]`，未 push。下一步继续由当前排障线程短轮巡查四端，优先合 clean commit、再派下一包；暂不使用卡住的组长长线程。

2026-07-06 17:28 CST real consumption seam 批次合入与继续派工：

1. 平台端：`5776c62 test(admin-web): guard real rbac consumption seams` 与 `5c85dae docs(admin-web): record real rbac consumption handoff` 已合入主仓；merge commit 为 `9e307cb merge: admin rbac real consumption seams`。本批新增 `auditEvidenceSummary` 安全摘要消费位和 real consumption source guard，不改 runtime 页面。
2. 企业端：`3040627 test(enterprise-web): guard real rbac consumption seams` 已合入主仓；merge commit 为 `c0bf919 merge: enterprise rbac real consumption seams`。本批为企业 action/facade feedback 补 `auditEvidenceSummary` type seam，并锁住 jobs/applications/interviews/settings 只能消费安全字段。
3. 小程序：`c5f4971 feat(mp): add real login material provider seams` 已合入主仓；merge commit 为 `a6ef8a1 merge: mp real login material seams`。本批新增 `miniapp-session` 可替换登录 provider contract 与 `miniapp-material-provider` seam，不接真实微信/OSS 密钥。
4. 合前 CR 与合后验证均通过：`@nuanyi/admin-web typecheck/lint/build`、`@nuanyi/enterprise-web typecheck/lint/build`、小程序全量 `apps/mp/scripts/verify-miniapp-*`、`@nuanyi/mp lint/typecheck/build/build:mp-weixin`、`git diff --check`。小程序 Sass legacy JS API warning 仍为既有非阻断，主仓 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-06 17:28:26 CST`。
5. API 未合入：小习 `API-RBAC-REAL-BLOCKER-NARROWING-PACK-01` 仍为 `active/inProgress`，worktree 有未提交 API/handoff 改动；已催继续当前包，不派新 API 任务，避免分支叠乱。
6. 合后 API health 仍为真实阻塞口径：`rbac.routePermissionMetadata.productionReady=false`、`runtimeEnforcedCounts.total=4/64`、`registryOnly=60`；`realPermissionSource`、`completeDataScopeEnforcement`、`foundationAuditLog` 仍是硬 blocker。RBAC production readiness 仍按约 **约 65%** 口径，不因 guard/seam 合入上调为完成。
7. 已继续派工：平台 `ADMIN-RBAC-REAL-CONSUMPTION-SMOKE-PACK-02`，企业 `ENTERPRISE-RBAC-REAL-CONSUMPTION-SMOKE-PACK-02`，小程序 `MP-LOGIN-MATERIAL-RUNTIME-CONSUMPTION-SMOKE-PACK-02`；API 继续当前 blocker narrowing 包。
8. 当前主仓 `main...origin/main [ahead 148]`，未 push。

## 6. 当前风险

| 风险 | 等级 | 处理方式 |
| --- | --- | --- |
| API 仍是内存仓储 | 高 | 当前可联调，但不能当生产语义；职位流程前必须先定 Prisma/持久化方案。 |
| session/RBAC 仍是临时 header | 高 | 企业管理员手机号、平台审核人、权限边界后续必须接真实 session store 和 RBAC。 |
| 日志能力刚接入，易变成按钮占位 | 高 | 日志入口必须接真实 API、分页、空态、错误态；否则不算完成。 |
| 状态机口径刚调整 | 高 | 驳回可改判通过、已通过不可重复审核，需要 API/平台/企业端一致。 |
| 时间格式分散 | 中 | 前端统一格式化，不直接展示 ISO。 |
| 文档上下文过长 | 中 | 不再新增碎片 MD；历史内容逐步压缩或归档。 |
| 子 worktree 基线不一致 | 中 | 集成只能按文件/切片移植，禁止整目录覆盖。 |
| 职位流程尚未落 Prisma | 高 | 今天先做最小 in-memory 纵向联调，handoff 必须记录 Prisma 事务、状态历史、日志和权限替换点。 |
| 企业端/平台端旧 worktree 基线不一致 | 高 | 新职位任务必须从干净主集成状态开始；旧 worktree 只读参考，禁止整分支/整目录合并。 |
| 前端 mock 被误当真实联调 | 高 | 当前职位/入驻审核验收主链路默认真实 API；后续新页面如用 mock 先行，只能在 adapter/dev fixture 层，页面必须只依赖 adapter，并在 handoff 标注 mock 边界。 |
| 小程序预览路径不一致 | 高 | 小邓继续前先确认微信开发者工具打开的 `dist/build/mp-weixin` 属于哪个 worktree；给用户截图或预览路径前必须重新构建并写入 handoff。 |
| 旧线程 cwd 与目标 worktree 不一致 | 高 | 旧 API/平台/小程序错 cwd 线程已改名只读；新建一次长期工位后，后续任务在长期 cwd 内切分支，不再每刀新会话。 |

## 6.0 固定 CWD 工作流

用户已明确要求恢复固定 cwd 工作流，后续调度按以下规则执行：

1. 一个同学 = 一个长期会话/cwd。
2. 一个任务 = 在该 cwd 内切一个新分支。
3. 任务完成 = 对应 handoff 更新 + 必要验证 + 小步 commit + `git status` clean。
4. 下一任务 = 同一个 cwd 内继续切分支。
5. 只有 cwd 错、dirty 无法判断、基线明显不对、或需要并行冲突任务时，才迁移/新建会话。
6. 禁止把“分支隔离”扩大成“每个分支一个新会话”。
7. 旧错 cwd 会话只读，不跨目录写；清点完成后再决定归档。

## 6.1 Worktree 台账

2026-07-01 老梁巡检结论：

| 角色 | 路径 | 分支 | 当前处理 |
| --- | --- | --- | --- |
| 组长主集成 | `/Users/hada6/Desktop/工作/暖益/MVP` | `main` | 当前本地 `main` 已含职位主链路集成提交；推送状态以 `git status` 为准。用户测试地址必须从这里启动，不再从子 worktree 给地址。 |
| API 长期工位 | `/Users/hada6/.codex/worktrees/8cb4/MVP` | `feat/api-company-onboarding-audit-flags-01` | 线程 `小习｜API长期工位`（`019f1cdc-afe1-72b3-b0d1-0bbfebb03cac`）；已提交 `04c3703 feat(api): add company onboarding audit flag flow`，worktree clean，作为后续 API 长期 cwd。 |
| 重复 API 暂停工位 | `/Users/hada6/.codex/worktrees/99aa/MVP` | `feat/api-onboarding-audit-flags-xixi-20260701` | 线程 `（重复API暂停）小习｜API 99aa`；已有同类未提交改动，已发暂停指令：不继续写、不提交、不回滚、不删除，后续只作取证。 |
| 企业端长期工位 | `/Users/hada6/.codex/worktrees/dcf0/MVP` | detached HEAD at `4537bf7` | 线程 `小蒋｜企业端长期工位`（`019f1cf0-64f2-7372-bbf9-1fa55134a429`）；clean。下一企业端任务先在此 cwd 内从正确基线切专属分支。 |
| 平台端长期工位 | `/Users/hada6/.codex/worktrees/d9da/MVP` | `feat/admin-onboarding-audit-flags-20260701` | 线程 `小毛｜平台端长期工位`（`019f1ce4-b308-79d0-93c1-93fc57844c6b`）；已提交 `9e4803e feat(admin-web): align onboarding audit flags`，worktree clean。 |
| 小程序长期工位 | `/Users/hada6/.codex/worktrees/44ee/MVP` | `chore/mp-long-station-preview-baseline-20260701` | 线程 `小邓｜小程序长期工位`（`019f1ce4-f224-7732-8032-6c25adce874c`）；已提交 `a516969 chore(mp): establish long station preview baseline`，worktree clean，预览目录已生成。 |
| 公共底座状态/开关 worktree | `.worktrees/codex/public-foundation-education-salary-state-20260701` | `feat/public-foundation-education-salary-state-20260701` | 已提交 `ba32e23` 简历匹配/面试状态拆分、`2dc1cf9` 企业入驻审核开关；后续 API/前端开关实现以此为准。 |
| 企业端薪资 UI worktree | `/Users/hada6/.codex/worktrees/678b/enterprise-job-salary-range-ui-01` | `codex/enterprise-job-salary-range-ui-01` | 已提交 `ff9bce1 feat(enterprise-web): add salary range months to job form`，worktree clean；待后续集成。 |
| 企业端入驻开关 worktree | `/Users/hada6/.codex/worktrees/678b/enterprise-onboarding-audit-flags-01` | `codex/enterprise-onboarding-audit-flags-01` | 已提交 `4537bf7 fix(enterprise-web): respect company onboarding audit flags`，worktree clean；待 API 合并后主集成批处理。 |
| 平台端职位薪资 worktree | `.worktrees/codex/admin-job-flow` | `codex/admin-job-flow` | 已提交 `ef6e72a fix(admin-web): align job audit salary range`，worktree clean；平台入驻开关另开干净 worktree。 |
| 小程序薪资/记录分层 worktree | `.worktrees/codex/mp-job-flow` | `codex/mp-job-flow` | 已提交 `f2b49bd feat(mp): align salary range and record status display`，worktree clean；预览目录为 `apps/mp/dist/build/mp-weixin`。 |
| API 开关/薪资状态候选 worktree | `.worktrees/codex/api-salary-state-guard-20260701` | `feat/api-salary-state-guard-20260701` | 当前停在 `bfa55fe`，尚未包含 `ba32e23/2dc1cf9`；继续 API 前先更新基线或新建干净 worktree。 |
| API 职位 worktree | `.worktrees/codex/api-job-flow` | `codex/job-api-rebase-jobid-guard-01` | 有效 API 切片已进入 `main`；后续若继续做 Prisma 持久化，应从最新 `main` 新建干净分支。 |
| 企业端职位 worktree | `.worktrees/codex/enterprise-job-flow` | `codex/enterprise-job-flow` | 已有提交多数进入 `main`；最新 `67b1f12` 企业未认证发布拦截被用户要求暂时忽略，未合入 `main`。 |
| 平台端旧职位 worktree | `.worktrees/codex/admin-job-flow` | `codex/admin-job-flow` | 已有薪资展示提交 `ef6e72a`；除集成该提交外，不继续叠企业入驻开关。 |
| 小程序旧职位 worktree | `.worktrees/codex/mp-job-flow` | `codex/mp-job-flow` | 已有薪资/记录分层提交 `f2b49bd`；后续继续小程序任务仍需先确认预览目录。 |
| API 收尾干净 worktree | `.worktrees/codex/api-onboarding-closeout` | `codex/api-onboarding-closeout` | 企业入驻收尾参考，已集成有效切片；不再继续开发。 |
| 企业端收尾干净 worktree | `.worktrees/codex/enterprise-onboarding-closeout` | `codex/enterprise-onboarding-closeout` | 企业入驻收尾参考，已集成有效切片；不再继续开发。 |
| 平台端收尾干净 worktree | `.worktrees/codex/admin-onboarding-closeout` | `codex/admin-onboarding-closeout` | 企业入驻收尾参考，已集成有效切片；不再继续开发。 |
| 旧 API 小习 | `/Users/hada6/.codex/worktrees/413d/MVP` | `codex/api-company-onboarding-current-guard` | 已改名 `（旧cwd只读）小习｜API`；只读取证，不再写。 |
| 旧企业端小蒋 | `/Users/hada6/.codex/worktrees/678b/MVP` | `codex/enterprise-company-onboarding-current-verify` | 已改名 `（旧cwd只读）小蒋｜企业端`；当前 dirty 且基线旧，不再作为写入工位，只读取证。 |
| 旧平台端小毛 | `/Users/hada6/.codex/worktrees/6fd7/MVP` | `codex/admin-company-onboarding-current-verify` | 已改名 `（旧cwd只读）小毛｜平台端`；只读取证，不再写。 |
| 旧小程序小邓 | `/Users/hada6/.codex/worktrees/6ae6/MVP` | `codex/mp-p0-visual-baseline` | 已改名 `（旧cwd只读）小邓｜小程序`；只读取证，不再写。 |
| 小程序职位 worktree | `.worktrees/codex/mp-job-flow` | `codex/mp-job-flow` | 当前最新 `f2b49bd`；继续前需让小邓刷新 handoff 并确认微信开发者工具打开统一预览目录。 |
| 旧初始化 | `.worktrees/codex/init-monorepo` | `codex/init-monorepo` | 归档候选；未经用户确认不删除。 |

处理原则：

1. API/企业端/平台端子 worktree 多数基线旧于 `main`，直接 merge 会产生跨端删除或回退风险。
2. 子 worktree 只作为取证和切片来源，不允许整目录覆盖主 worktree。
3. 如需继续派工，优先使用对应同学长期 cwd，在该 cwd 内切新分支；旧 worktree 等用户确认后再逐个归档。
4. 小程序 worktree 的 `apps/mp/node_modules`、`apps/mp/dist` 是 ignored 本地依赖/构建产物，不提交；如需清理必须遵守禁止批量删除规则，先由用户手动确认。

## 7. 下次职位流程准入

进入职位发布/审核/展示闭环前，必须先按 `docs/lead/development-issue-playbook.md` 的“企业入驻 API 联调复盘”和“下次职位流程开工准入”执行。

最低要求：

1. API 先行：状态机、唯一键、DTO、错误码、日志、分页、权限/session 先定。
2. 前端只接 adapter，不恢复页面 mock 或直接 fetch。
3. 日志和历史态从一开始纳入接口和 UI，不做后补按钮。
4. 测试数据清理方式提前说明。

## 7.1 投递线索池当前口径

2026-07-01 已确认投递线索池 MVP 状态机：

1. 求职者投递、企业邀约等新的职位匹配申请，会在平台投递线索池新增记录。
2. 线索主状态固定为：待分配、待跟进、跟进中、已完单。
3. 待分配支持查看、分配；分配后进入待跟进，待跟进仍支持再次分配。
4. 待跟进点击跟进并录入内容后进入跟进中；跟进中可追加多次跟进记录，状态不变。
5. 跟进中点击完单并选择完单原因后进入已完单；完单原因单独存储，后续再做组合文案展示。
6. 线索列表展示简历匹配状态和当前状态持续时间；已投递/企业已查看超过 2 天时持续时间标红，不改写线索状态。
7. MVP 不自动识别联系成功/失败；阿里云云联络中心同步作为低优任务，不能阻塞当前线索池。

## 7.2 简历线索当前集成状态

2026-07-01 已先行合入 `main`：

1. `docs/lead-state-alignment-20260701`：PRD、字段字典、技术方案、公共底座与 shared-kernel README 的状态机口径同步。
2. `feat/api-resume-application-create-20260701`：小程序投递创建、平台线索入池、线索四态 domain/API/shared-kernel 契约。
3. `feat/enterprise-resume-actions-20260701`：企业端收到的简历动作准备态、简历匹配状态与面试状态展示分层。
4. `feat/mp-resume-current-main-20260701`：小程序当前 main 基线阻断交接文档，仅记录事实，不代表小程序简历功能完成。
5. `feat/admin-lead-pool-followup-20260701`：平台端线索池四态列表、分配/跟进/完单动作准备态和 API 契约对齐。

平台端说明：

1. 已完成返工并合入 `main`，当前使用 API/shared-kernel 契约 `pending_follow`，动作 endpoint 对齐 `/assign`、`/follow-records`、`/complete`。
2. 平台端当前仍是动作准备态，真实分配/跟进/完单写操作需等 API 权限、日志、持久化补齐后再打开。

## 8. 文档精简策略

1. `engineering-dashboard.md` 只保留当前有效状态，不再记录长巡检流水。
2. 四端 `task-handoff.md` 已完成第一轮瘦身：顶部保留当前摘要、任务、风险和完成门禁。
3. 企业端 handoff 已进一步拆成“短索引 + 独立任务文件”，后续企业端会话不再把长正文反复追加到同一个 `task-handoff.md`。
3. `docs/tasks/EW-B02`、`docs/tasks/ADMIN-PREP`、`docs/tasks/enterprise-web-prep` 是归档候选，需用户确认后逐个移动。
4. 不批量删除文件或目录；归档只能一次处理明确路径。

2026-07-07 企业端职位收尾三包冲突接管合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小蒋 | `ENTERPRISE-JOB-FORM-DEMO-VALIDATION-COPY-01` | 已合入 `d4125bf8`：收口 `/jobs/new`、`/jobs/[jobId]/edit` 薪资面议和薪资薪数字段演示校验文案，guard 锁住不得提前硬造招聘人数/福利标签。 |
| 小蒋 | `ENTERPRISE-JOB-LIST-EMPTY-LOADING-ERROR-POLISH-01` | 已合入 `36c9ca5b`：`/jobs` 列表错误态显示安全中文和重新加载入口，筛选/Tab 无结果与无筛选空态分开表达。 |
| 小蒋 | `ENTERPRISE-JOB-DEMO-ROUTE-READINESS-GUARD-01` | 已合入 `dd9cef71`：锁住 `/jobs`、`/jobs/new`、`/jobs/[jobId]/edit` route 层只做 `ProtectedEnterprisePage + page component` 包装，不直读 API、不回退 mock、不写跨端完成承诺。 |

本批冲突处理与验证：

1. merge 会话预检冲突由本组长会话接管处理，实际冲突仅在 `docs/tasks/enterprise-web/current-snapshot.md`、`docs/tasks/enterprise-web/task-handoff.md`；运行时代码和 guard 文件无语义冲突。
2. 文档冲突处理规则：最新 route readiness guard 置顶，list empty/error、form validation、reject/resubmit 历史完整保留；`current-snapshot.md` 风险编号顺延到 49/50。
3. 合后验证通过：`node ./scripts/verify-company-job-publish-final.mjs`、`node ./scripts/verify-publish-form-components.mjs`、`node ./scripts/verify-job-publish-page-auth-address-ux.mjs`、`node ./scripts/verify-resume-jobs-acceptance.mjs`。
4. 合后企业端三件套通过：`pnpm --filter @nuanyi/enterprise-web typecheck`、`lint`、`build`。
5. 主仓 `git diff --check` 通过；当前本地 `main...origin/main [ahead 114]`，未 push。

本批风险口径：

1. 本批只收口企业端职位演示 UX/guard，不代表跨端职位闭环、用户手动验收、生产 RBAC 或小程序最终可见性完成。
2. 前两个包改了企业端运行时代码，主仓企业端 3002 后续给用户演示前应重启并探活；route readiness guard 包本身不要求单独重启。

2026-07-07 小程序职位收尾六包冲突接管合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小邓 | `MP-JOB-HOME-SEARCH-READINESS-POLISH-01` | 已合入 `b2670547`：职位首页搜索栏保留在 quick filter 下方，展示 `稍后开放` readiness，点击只提示 `搜索职位功能稍后开放`，不做假搜索。 |
| 小邓 | `MP-JOB-FILTER-READINESS-POLISH-01` | 已合入 `0a4cdbd7`：城市、筛选、附近/最新 quick filter 点击后提示稍后开放且当前职位列表不会改变，不让用户误以为过滤已生效。 |
| 小邓 | `MP-JOB-DETAIL-FIELD-SAFE-COPY-01` | 已合入 `74e13591`：职位详情缺失招聘人数、详细地址、距离、企业说明等字段时走 mapper/view model 安全占位，不显示 raw null/undefined，不编造数据。 |
| 小邓 | `MP-JOB-LIST-REFRESH-FEEDBACK-SMOKE-02` | 已合入 `0da1dd1d`：source guard 锁住下拉刷新成功 `职位已更新`、刷新失败不清空旧列表、回 tab 静默刷新不展示成功槽。 |
| 小邓 | `MP-JOB-CARD-DENSE-SPACING-POLISH-01` | 已合入 `599aed4f`：职位首页搜索栏到首张卡片的静止间距收紧，普通模式 `8rpx`、大字模式 `12rpx`，保留刷新反馈槽和分页/loadMore retry。 |
| 小邓 | `MP-MY-JOB-EXPECTATION-ENTRY-GUARD-01` | 已合入 `a5dfdabf`：guard 锁住求职期望入口只保留在“我的”页常用功能和统一 navigation facade，职位 tab / `JobHomeFilters` 不回归求职期望入口。 |

本批冲突处理与验证：

1. merge 阻塞由本组长会话接管处理；实际冲突主要集中在 `docs/tasks/mp/current-snapshot.md`、`docs/tasks/mp/task-handoff.md`，以及少量 source guard 断言顺序冲突。运行时代码冲突均可判定保留两侧语义。
2. 冲突处理规则：每条最新任务置顶，前序搜索/筛选/详情/刷新/间距/我的页入口历史压缩保留；source guard 中搜索 readiness、筛选 readiness、详情安全字段、刷新反馈槽、卡片间距和“我的”页求职期望入口 guard 均保留。
3. 主仓定向 verify 通过：`verify-miniapp-job-api-source.ts`、`verify-miniapp-request-boundary.ts`、`verify-miniapp-job-api-mapper.ts`、`verify-miniapp-accessibility-empty-state-source.ts`、`verify-miniapp-coverage-source.ts`。
4. 主仓全量 `apps/mp/scripts/verify-miniapp-*` 中 source guards 均通过；首次 preview smoke 因 3001 未启动报 `ECONNREFUSED 127.0.0.1:3001`，组长随后从主仓启动 API 3001，`/api/v1/health` 返回 200 后重跑 `verify-miniapp-job-real-api-preview-smoke.ts` 通过，样本 `title="小程序预览联调职位 1783423107920"`、`jobId="job-27"`。
5. 主仓 `pnpm --filter @nuanyi/mp typecheck`、`lint`、`build`、`build:mp-weixin` 均通过；Sass legacy JS API warning 仍是既有非阻断。
6. 主仓 `git diff --check` 通过；小程序预览目录 `/Users/hada6/Desktop/工作/暖益/MVP/apps/mp/dist/build/mp-weixin` 当前时间 `2026-07-07 19:19:11 CST`。
7. 为补 preview smoke，API 3001 已从主仓 `apps/api` 启动，进程日志显示 Nest application successfully started；未重启企业端/平台端/小程序 dev 服务。

本批风险口径：

1. 本批只收口小程序职位演示 UX/guard，不代表生产搜索/筛选 API、生产 RBAC 或真机 LAN API 配置完成。
2. 真机预览仍不能使用 `127.0.0.1:3001`，需要 LAN `VITE_MP_API_BASE_URL`。
3. 搜索/筛选仍是 readiness，不改变职位列表 query；后续接真实搜索/筛选必须进入 adapter/query seam。

2026-07-07 API / 平台演示前置包受控合入与 API 数据重置：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小习 | `API-DEMO-DATA-RESET-RUNBOOK-01` | 已合入 `f0e17494`：新增职位 dev-file 演示数据 reset/snapshot runbook 与 contract，明确通过 `NUNYI_API_JOB_POSTING_STORE_FILE` 切新 store 文件实现安全 reset，不删除旧 store。 |
| 小毛 | `ADMIN-COMPANY-AUDIT-DEMO-CHECKLIST-01` | 已合入 `7c00f37b`：企业认证审核日志失败态改走安全中文文案，新增 demo checklist guard，锁住 `/audit/company-onboarding` 列表/详情/日志/通过/驳回的安全消费边界。 |

本批合后验证：

1. API：`pnpm --filter @nuanyi/api exec tsx test/job-demo-data-reset-runbook-contract.test.ts`、`test`、`typecheck`、`lint`、`build` 均通过。
2. 平台端：`pnpm --filter @nuanyi/admin-web exec node --experimental-strip-types src/features/platform-pages/audit/company-onboarding-demo-checklist.typecheck.ts`、`verify:source-guards`、`typecheck`、`lint`、`build` 均通过；`verify:source-guards` 仍有既有 `MODULE_TYPELESS_PACKAGE_JSON` warning，不阻断。
3. 主仓 `git diff --check` 通过；合并后本地 `main...origin/main [ahead 132]`，未 push。

API 数据重置事实：

1. 已停止旧 API 3001 watcher PID `47734`，并从主仓 `/Users/hada6/Desktop/工作/暖益/MVP/apps/api` 重新启动 3001。
2. 新 API 启动环境：`PORT=3001`，`NUNYI_API_JOB_POSTING_STORE_FILE=/Users/hada6/Desktop/工作/暖益/MVP/tmp/job-demo-snapshots/job-demo-fresh-20260707-192529.json`。
3. `/api/v1/health` 返回 HTTP 200，`jobPosting.persistence` 为 `runtimeProvider=devFile`、`devFilePersistenceEnabled=true`、`productionReady=false`。
4. 新 store 文件已生成；当前默认 dev seed 会自动保留 `company-1 / 暖益科技有限公司 / 产品经理` 这一套基础演示数据，因此这次 reset 的含义是隔离旧手工测试数据，不是让职位/企业认证列表物理变成 0 条。
5. 正确企业认证审核列表接口 `/api/v1/admin/audit-tasks?page=1&pageSize=20` 当前仅返回默认 seed 的 `company-onboarding-audit-1`；职位审核列表 `/api/v1/admin/job-posting-audit-tasks?page=1&pageSize=20` 当前仅返回默认 seed 的 `job-posting-audit-1`。
6. 平台页面 `http://127.0.0.1:3003/audit/company-onboarding` 返回 HTTP 200。

本批风险口径：

1. 旧职位 store 文件没有删除，当前运行态只是切到新 store 文件；如需物理清理旧 snapshot，必须用户单独确认后逐个明确文件处理。
2. 当前 API 没有禁用默认 dev seed 的开关；若演示要求小程序职位列表完全 0 条，需要后续单独做一个小包加安全开关，而不能靠删除文件实现。

2026-07-07 小程序残疾人认证页精简表单受控合入：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小邓 | `MP-DISABILITY-CERTIFICATION-SIMPLE-FORM-UX-01` | 已合入 `7a3489e6`：按截图反馈精简残疾人认证页，只保留顶部 `残疾人认证` 标题与状态标签、残疾证正反面本地选择/预览卡片、残疾人姓名和证件号输入框、底部 `提交审核`。 |

本批合后验证：

1. 分支从最新 `main` 创建，worktree clean，handoff 已由小邓更新；diff 只覆盖 `apps/mp` 认证页、相关 source guard 与 `docs/tasks/mp/*`。
2. 主仓全量 `apps/mp/scripts/verify-miniapp-*` 通过；真实 API preview smoke 使用 `http://127.0.0.1:3001` 通过，样本 `title="小程序预览联调职位 1783424938008"`、`jobId="job-4"`。
3. 主仓 `pnpm --filter @nuanyi/mp typecheck`、`lint`、`build`、`build:mp-weixin` 均通过；Sass legacy JS API warning 仍是既有非阻断。
4. 主仓 `git diff --check` 通过；小程序预览目录 `/Users/hada6/Desktop/工作/暖益/MVP/apps/mp/dist/build/mp-weixin` 当前时间 `2026-07-07 19:49:25 CST`。

本批风险口径：

1. 本轮是演示优先 UI 精简，不代表真实 OCR、真实材料上传、真实提交审核或认证生产闭环完成。
2. 页面只使用 `uni.chooseImage` / `uni.previewImage` 做本地图片选择和预览，不接 `uploadFile`、不直连 API、不展示 objectKey/signedUrl/bucket/internalPath/auditLog 等 provider 内部字段。
3. 完整填写后仍提示 `提交审核能力准备中`，不伪造提交成功。

2026-07-07 API 演示空数据开关与 3001 重置：

| 负责人 | 已合入任务 | 验收点 |
| --- | --- | --- |
| 小习 | `API-DEMO-DISABLE-DEFAULT-SEED-TOGGLE-01` | 已合入 `67d76a73`：新增 `NUNYI_API_DISABLE_DEFAULT_DEV_SEED=1`，用于本地/dev 演示前关闭默认企业/职位 seed 和残疾证内存 demo seed；默认不设置时行为不变。 |

本批合后验证：

1. 候选分支 `fix/api-demo-disable-seed-toggle-20260707` 已更新 API handoff/current-snapshot 并提交 `47f4784a`。
2. 候选分支完整 API 验证通过：`pnpm --filter @nuanyi/api test`、`typecheck`、`lint`、`build`、`git diff --check`。
3. 主仓合入后复跑通过：`default-dev-acceptance-seed.test.ts`、`disability-certification-audit-contract.test.ts`、`@nuanyi/api typecheck/lint/build`、`git diff --check`。

API 3001 当前演示空数据运行态：

1. 已停止旧 3001 watcher，并从主仓 `/Users/hada6/Desktop/工作/暖益/MVP/apps/api` 重启。
2. 当前启动环境：`PORT=3001`、`NUNYI_API_DISABLE_DEFAULT_DEV_SEED=1`、`NUNYI_API_JOB_POSTING_STORE_FILE=/Users/hada6/Desktop/工作/暖益/MVP/tmp/job-demo-snapshots/job-demo-empty-20260707-200109.json`。
3. `/api/v1/health` 返回 HTTP 200，`jobPosting.persistence` 为 `runtimeProvider=devFile`、`devFilePersistenceEnabled=true`、`productionReady=false`。
4. 演示入口初始数据已确认全空：
   - 企业认证审核 `/api/v1/admin/audit-tasks?page=1&pageSize=20`：`totalItems=0`
   - 职位审核 `/api/v1/admin/job-posting-audit-tasks?page=1&pageSize=20`：`totalItems=0`
   - 小程序职位 `/api/v1/miniapp/jobs?page=1&pageSize=20`：`totalItems=0`
   - 残疾证审核 `/api/v1/admin/disability-certification-audit-tasks?page=1&pageSize=20`：`totalItems=0`

本批风险口径：

1. 这是本地/dev 演示空数据开关，不是生产清库能力。
2. 没有删除旧职位 store 或 snapshot；旧数据仍可通过旧 store 路径回看。
3. 若后续重启 API 时漏掉 `NUNYI_API_DISABLE_DEFAULT_DEV_SEED=1`，默认 seed 会再次出现。
