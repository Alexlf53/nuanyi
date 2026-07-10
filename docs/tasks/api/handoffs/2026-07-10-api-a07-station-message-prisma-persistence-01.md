# API-A07-STATION-MESSAGE-PRISMA-PERSISTENCE-01

## 任务

将站内消息从 dev in-memory repository 收口到 Prisma 持久化，保持小程序消息接口契约不变。

## 改动

1. 新增 `station_messages` Prisma 模型和 migration，覆盖收件人、类型、标题、正文、关联对象、已读时间、创建时间。
2. 新增 `StationMessagePrismaRepository`，API 配置 `DATABASE_URL` 时由消息模块统一使用；无数据库配置时保留 in-memory contract adapter。
3. 消息列表、未读数、单条已读、全部已读和业务事件写入统一经过 `StationMessageService`，HTTP 路由和 DTO 未变。
4. 调整调用方等待异步消息写入，避免 Prisma 写入在业务响应后悬挂。
5. 新增 Prisma persistence contract，并更新既有消息 contract 为异步 HTTP 调用。

## 验证

1. `pnpm --filter @nuanyi/api exec tsx test/miniapp-station-messages-contract.test.ts` 通过。
2. `pnpm --filter @nuanyi/api exec tsx test/station-message-prisma-persistence-contract.test.ts` 通过。
3. `pnpm --filter @nuanyi/api typecheck` 通过。
4. `pnpm --filter @nuanyi/api build` 通过。
5. `DATABASE_URL=... pnpm exec prisma validate --schema prisma/schema.prisma` 通过。
6. `git diff --check` 通过。
7. 集成 CR 修正 `StationMessagePrismaRepository` 的 Nest 注入令牌，并新增回归断言；消息 Prisma contract、消息 HTTP contract、API typecheck/build 复验通过。

## 运行态与风险

1. 本地 PostgreSQL/容器不可访问：Docker socket 返回 permission denied，因此未能执行 `prisma migrate deploy`、API 重启、health 或重启后 HTTP 消息读取验收。
2. 持久化路径依赖 `DATABASE_URL`；进程配置数据库后会直接使用 Prisma repository，数据库不可用时启动/请求会暴露基础设施故障，不回退到内存，避免读写来源分裂。
3. 未做推送通知、复杂模板、消息中心或消息驱动业务状态。

## Git

已提交：`81310530 feat: persist station messages with prisma`
分支：`feat/api-a07-station-message-persistence`
独立工作树：`/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/codex/api-a07-station-message-persistence`
当前状态：代码提交已完成；本次 handoff 文档补充提交后工作树保持 clean。

## 集成 CR

1. 修正 `PrismaService` type-only 导入导致编译后 Nest 构造参数令牌变为 `Function` 的启动阻断。
2. 仓储构造函数显式使用 `@Inject(PrismaService)`，避免依赖装饰器元数据推断。
