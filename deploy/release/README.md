# 线上发布运行手册

在项目根目录执行。

## 首次部署

```bash
scripts/deploy-production.sh bootstrap
scripts/deploy-production.sh deploy all --migrate
```

必需配置：

```text
/srv/nuanyi/live                 # Git 仓库
/etc/nuanyi/api.env
/etc/nuanyi/enterprise.env       # ENTERPRISE_API_PROXY_ORIGIN=http://127.0.0.1:3001
/etc/nuanyi/admin.env            # NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:3001
```

## 发布

```bash
scripts/deploy-production.sh preflight all
scripts/deploy-production.sh deploy api --migrate
scripts/deploy-production.sh deploy enterprise
scripts/deploy-production.sh deploy admin
scripts/deploy-production.sh deploy marketing
```

仅 Prisma migration 有变更时使用 `deploy api --migrate`。

## 健康检查

```bash
curl -fsS https://api.alexlf.ccwu.cc/api/v1/health
curl -fsSI https://qiye.alexlf.ccwu.cc/login
curl -fsSI https://pingtai.alexlf.ccwu.cc/login
curl -fsSI https://www.alexlf.ccwu.cc/
```

## 502 恢复

企业端、平台端、API 同时 `502`：

```bash
scripts/deploy-production.sh preflight all
scripts/deploy-production.sh deploy api
scripts/deploy-production.sh deploy enterprise
scripts/deploy-production.sh deploy admin
```

失败日志：

```bash
ssh root@38.54.88.144 'journalctl -u nuanyi-api.service -u nuanyi-enterprise.service -u nuanyi-admin.service -n 80 --no-pager'
```

## 当前 API 状态

2026-08-06：API 暂以最后可运行 release 的 `tsx src/main.ts` 启动。下一次执行 `deploy api` 后恢复 `node dist/main.js`。

## 查看

```bash
scripts/deploy-production.sh status
```

## 回滚

```bash
scripts/deploy-production.sh rollback api /srv/nuanyi/releases/<release>
scripts/deploy-production.sh rollback all /srv/nuanyi/releases/<release>
```
