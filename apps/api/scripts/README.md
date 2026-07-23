# API Scripts

## Enterprise Talent Runtime Seed

仅本地开发验收执行：

```sh
NUNYI_LOCAL_DEV_SEED=1 pnpm --filter @nuanyi/api seed:enterprise-talent-runtime
```

命令要求已注入 `DATABASE_URL`，且在 `NODE_ENV=production` 时始终拒绝执行。
预期门禁失败会返回明确提示，数据库和其他意外失败不会输出底层连接详情。
