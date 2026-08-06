# 线上发布

在项目根目录执行。

## 首次配置

```bash
scripts/deploy-production.sh bootstrap
scripts/deploy-production.sh deploy all --migrate
```

服务器需已有：

```text
/srv/nuanyi/live                 # Git 仓库
/etc/nuanyi/api.env
/etc/nuanyi/enterprise.env       # ENTERPRISE_API_PROXY_ORIGIN=http://127.0.0.1:3001
/etc/nuanyi/admin.env            # NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:3001
```

## 日常发布

先合并到 `main` 并 `git push`，再按实际改动选择一条：

```bash
scripts/deploy-production.sh deploy api --migrate
scripts/deploy-production.sh deploy enterprise
scripts/deploy-production.sh deploy admin
scripts/deploy-production.sh deploy marketing
```

只有 Prisma migration 变更才带 `--migrate`。

## 发布前

```bash
scripts/deploy-production.sh preflight all
```

预检通过后再发布。预检会检查服务器用户、Git worktree、环境文件、systemd 工作目录和官网 Nginx 根目录。

## 健康检查

```bash
curl -fsS https://api.alexlf.ccwu.cc/api/v1/health
curl -fsSI https://qiye.alexlf.ccwu.cc/login
curl -fsSI https://pingtai.alexlf.ccwu.cc/login
curl -fsSI https://www.alexlf.ccwu.cc/
```

## 502 恢复

若企业端、平台端、API 同时 `502`，先在本机执行：

```bash
scripts/deploy-production.sh preflight all
scripts/deploy-production.sh deploy api
scripts/deploy-production.sh deploy enterprise
scripts/deploy-production.sh deploy admin
```

不要手动修改 Nginx upstream。三个服务由各自的运行链接承接：

```text
/srv/nuanyi/api-live
/srv/nuanyi/enterprise-live
/srv/nuanyi/admin-live
```

恢复后执行“健康检查”。如果 `preflight` 失败或发布失败，保留失败 release，读取服务日志：

```bash
ssh root@38.54.88.144 'journalctl -u nuanyi-api.service -u nuanyi-enterprise.service -u nuanyi-admin.service -n 80 --no-pager'
```

## 当前临时状态

2026-08-06 API 已临时回退为最后可运行 release 的 `tsx` 启动方式，以恢复线上服务。下一次 API 正式发布会同步 `nuanyi-api.service`、构建 `dist` 并恢复 `node dist/main.js` 启动。

## 查看

```bash
scripts/deploy-production.sh status
```

## 回滚

先从 `status` 复制 release 路径：

```bash
scripts/deploy-production.sh rollback api /srv/nuanyi/releases/<release>
scripts/deploy-production.sh rollback all /srv/nuanyi/releases/<release>
```
