# 职位持久化运行说明

职位 API 的默认 `auto` 与显式 `prisma` 模式必须配置 `DATABASE_URL` 并具备完整 Prisma 职位委托。任一条件不满足时，`jobPosting.persistence` 显示 `runtimeProvider=unavailable`，职位读写返回 `JOB_POSTING_PERSISTENCE_UNAVAILABLE`，不会读取或创建本机 JSON。

仅自动化测试可显式设置：

```bash
NODE_ENV=test NUNYI_API_PERSISTENCE_MODE=memory
```

该内存模式不用于普通本地启动、演示环境或生产环境。真实演示和验收应连接 PostgreSQL，并通过 `/api/v1/health` 确认 `runtimeProvider=prisma`、`availability=available`。
