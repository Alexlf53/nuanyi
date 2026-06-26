# API 侧开发交接

更新日期：2026-06-26

## 1. 任务边界

主目录：`apps/api`

负责人称呼：小习。

组长称呼：老梁。

API 侧负责：

1. NestJS 模块化单体 API。
2. Prisma schema、数据库迁移和种子数据边界。
3. Foundation 层：auth、rbac、audit-log、files、dictionary、config。
4. Domain 层：users、resumes、companies、jobs、applications、interviews、leads、audit、risk、messages。
5. Apps/BFF 层：mp、enterprise、admin 三端接口编排。

不负责：

1. 小程序、企业端、平台端 UI。
2. 在前端页面内临时补业务规则。
3. 绕过公共底座私自定义状态、权限和 DTO。

## 2. 当前状态

| 项目 | 状态 |
| --- | --- |
| 会话标题 | 暖益｜API 侧开发 |
| 负责人称呼 | 小习 |
| 线程 ID | `019f0286-ada8-7592-aaca-054ecf4f0656` |
| worktree | `/Users/hada6/.codex/worktrees/413d/MVP` |
| Git 状态 | 未提交，待小习首轮回填 |
| 当前切片 | `API-01 NestJS/Prisma 基础模块与契约边界` |
| 当前 PR | 无 |
| 小程序影响 | 不触碰 `apps/mp` 页面 |
| 企业端影响 | 不触碰 `apps/enterprise-web` 页面 |
| 平台端影响 | 不触碰 `apps/admin-web` 页面 |

## 3. 本轮目标

`API-01` 的目标是建立后端可持续演进的骨架，不是一次性做完所有业务接口。

本轮必须完成：

1. 确认或建立 `apps/api` NestJS 基础结构。
2. 建立模块分层目录：`foundation`、`domain`、`apps`。
3. 建立 Prisma schema 基线，覆盖核心业务对象的第一版表结构。
4. 建立健康检查接口：`GET /api/v1/health`。
5. 建立统一响应、分页、错误结构的 DTO 边界。
6. 建立字典/枚举只读接口或接口草案，用于承接行业、学历、经验、残疾类别等稳定字典。
7. 输出本轮验证结果和后续接口依赖清单。

## 4. 架构硬约束

后端技术栈保持：

1. NestJS + TypeScript。
2. Prisma。
3. PostgreSQL 16。
4. Redis 7 作为缓存/轻队列预留。

模块边界：

```text
controller -> application service -> domain service -> repository/prisma
```

禁止：

1. controller 直接写 Prisma。
2. A 模块 repository 直接改 B 模块状态。
3. 消息模块反向驱动业务状态。
4. 操作日志承载业务判断。
5. 为了满足某个前端页面，临时新增一套不稳定状态/权限/DTO。

允许：

1. 本轮用最小 service/repository 骨架占位。
2. Prisma schema 先覆盖字段字典中的核心对象，待确认字段用注释或文档记录，不做强规则。
3. 字典类能力先做只读，不做运营增删改功能。

## 5. Prisma schema 范围

第一版 schema 至少覆盖以下对象的基础结构：

1. 求职者用户。
2. 用户住址。
3. 求职期望。
4. 在线简历。
5. 附件简历。
6. 残疾证认证申请。
7. 公司/企业。
8. 企业账号。
9. 职位。
10. 投递。
11. 投递状态历史。
12. 面试。
13. 投递线索。
14. 跟进记录。
15. 审核单。
16. 消息。
17. 风控规则。
18. 黑白名单条目。
19. 风控命中记录。
20. 平台账号。
21. 角色。
22. 权限。
23. 文件。
24. 操作日志。
25. 系统配置。

字段来源优先级：

1. `docs/prd/2026-06-26-业务对象字段字典.md`
2. `docs/tech/2026-06-25-暖益MVP技术方案.md`
3. 三端 PRD

注意：

1. 字段字典是产品字段字典，不是最终 schema，不能机械照抄。
2. 敏感字段必须预留加密/脱敏边界。
3. 删除类能力优先软删除或启停状态，避免破坏历史数据。

## 6. 公共底座边界

小习可以读取 `packages/shared-kernel`，但本轮不直接改 shared-kernel，除非老梁单独授权。

如果发现 schema/API 需要新增：

1. 状态枚举。
2. 权限码。
3. 行业、学历、经验、残疾类别等稳定字典。
4. 跨端 DTO。
5. 错误码。

必须先记录到本文档的“公共底座缺口”，由老梁统一集成。

## 7. 验收标准

静态验收：

```bash
pnpm --filter @nuanyi/api lint
pnpm --filter @nuanyi/api typecheck
pnpm --filter @nuanyi/api build
pnpm --filter @nuanyi/api prisma:format
pnpm --filter @nuanyi/api prisma:validate
```

如果当前工程命令不同，小习必须先记录实际可用命令，再运行等价验证。

接口验收：

1. `GET /api/v1/health` 返回统一成功响应。
2. OpenAPI/Swagger 如已接入，能看到健康检查和基础 DTO。
3. 字典/枚举接口若本轮实现，必须是只读且来源清楚。

交接验收：

1. 更新本文档的线程 ID、worktree、验证命令和结果。
2. 记录 Prisma schema 覆盖对象和未覆盖原因。
3. 记录公共底座缺口。
4. 记录前端三端后续可对接的接口清单。

## 8. 风险与阻塞

| 风险 | 当前判断 | 处理方式 |
| --- | --- | --- |
| schema 一次性过大 | 高风险 | 先做核心字段基线和关系骨架，待确认字段不做强规则。 |
| 前端临时接口牵着后端走 | 高风险 | API 先守契约边界，前端临时需求进依赖清单，不直接污染 domain。 |
| shared-kernel 冲突 | 高风险 | 本轮只记录缺口，不直接修改 shared-kernel。 |
| 真实第三方未接入 | 中风险 | 保持 adapter 边界，先不接短信、OSS、实名、企业认证真实服务。 |

## 9. 接手必读

1. `AGENTS.md`
2. `README.md`
3. `docs/lead/engineering-dashboard.md`
4. `docs/architecture/public-foundation.md`
5. `docs/checklists/public-foundation-adoption.md`
6. `packages/shared-kernel/README.md`
7. `docs/prd/2026-06-26-业务对象字段字典.md`
8. `docs/prd/2026-06-26-三端页面字段清单.md`
9. `docs/tech/2026-06-25-暖益MVP技术方案.md`
10. `docs/tech/2026-06-26-暖益MVP任务拆解.md`
11. 三端 PRD 中与接口相关章节
