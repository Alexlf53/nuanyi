# API 侧开发交接

更新日期：2026-06-29

维护说明：本文经老梁做上下文瘦身，只保留当前有效摘要和完成门禁；不替小习声明任务完成。API 最终完成状态仍以小习更新本文件后的 handoff 为准。

## 当前摘要

| 项目 | 状态 |
| --- | --- |
| 负责人 | 小习 |
| 线程 ID | `019f0286-ada8-7592-aaca-054ecf4f0656` |
| 主目录 | `apps/api` |
| 当前主线 | 企业入驻审核闭环 |
| 当前任务 | `COMPANY-ONBOARDING-API-REAL-04` |
| 任务状态 | 进行中，待小习刷新 handoff 后进入组长巡检 |

## 当前任务

小习只处理 API，不改三端 UI。当前验收点：

1. 企业入驻审核 API 支持驳回态再次改判通过。
2. 已通过态不允许重复审核或再次驳回，除非企业重新提交生成新的当前态记录。
3. 审核日志接口支持分页，默认 `page=1&pageSize=10`。
4. 企业入驻列表只返回唯一性下的最新当前态，并按 `latestUpdatedAt` 倒序。
5. 所有写操作的企业管理员手机号、审核人、权限边界不得来自 body 伪造；当前 dev header/session 边界必须写清。
6. 测试覆盖提交、驳回、驳回改判通过、已通过重复操作拦截、日志分页。

## 当前契约入口

优先看：

1. `docs/lead/company-onboarding-review-flow.md`
2. `packages/shared-kernel`
3. `docs/architecture/public-foundation.md`
4. `docs/checklists/public-foundation-adoption.md`

API 不允许为了页面临时新增另一套状态、DTO、错误码或日志结构；确需新增先记录公共底座缺口。

## 最近负责人交接摘要

当前文件系统中的小习负责人 handoff 仍停留在 2026-06-26 的 `API-01 NestJS/Prisma 基础模块与契约边界` 阶段。用户曾转述过小习完成 `COMPANY-ONBOARDING-API-REAL-02-FOLLOWUP` 且 `pnpm test && pnpm typecheck && pnpm lint && pnpm build` 通过，但该内容没有落到当前文件系统的本文档中。

因此本文件存在明确冲突：聊天转述比仓库 handoff 新。后续以仓库 handoff 为准，小习完成当前任务前必须补写真实最新状态。

## 当前风险

| 风险 | 处理 |
| --- | --- |
| 本文件负责人 handoff 落后于 dashboard | 小习完成当前任务前必须刷新本文档。 |
| API 仍是 dev/in-memory 仓储 | 可用于联调，不可当生产语义；职位流程前需定 Prisma 持久化。 |
| session/RBAC 仍未真实接入 | 当前只能记录 dev header/session 边界，不能让 body 覆盖操作者。 |
| 日志分页和状态机刚调整 | 必须用测试锁住驳回改判通过、已通过禁止重复审核。 |

## 完成前门禁

小习声明完成前必须写回：

1. 本轮实际修改文件。
2. 是否触碰 shared-kernel、Prisma、根依赖、lockfile、三端 UI。
3. 验证命令和结果。
4. 接口路径、请求/响应变化、错误码和分页规则。
5. 未完成事项、真实 session/RBAC/Prisma 替换点。

给前端测试地址或接口前，必须确认 API 服务已启动、目标接口不是 404/500，并说明内存数据清理方式。
