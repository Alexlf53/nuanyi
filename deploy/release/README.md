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

发布前可单独检查：

```bash
scripts/deploy-production.sh preflight all
```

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
