# 职位演示数据 reset / snapshot runbook

更新时间：2026-07-07

用途：给组长和联调同学一个安全的本地演示数据准备方式。这个 runbook 只服务本地 dev-file 职位链路，不代表生产持久化方案。

## 1. 适用前提

当前职位 demo 数据满足以下口径时可用：

1. API 没有配置 `DATABASE_URL`
2. `jobPosting.persistence` 仍是 `runtimeProvider=devFile`
3. API 通过 `NUNYI_API_JOB_POSTING_STORE_FILE` 或默认 `tmp/api-job-posting-store.json` 读写本地职位 store

不适用于：

1. 正式 Postgres / Prisma 生产持久化
2. 多人共用同一 store 文件
3. 需要删除旧快照文件的场景

## 2. 核心原则

不要删除现有 demo 数据文件。安全 reset 的做法是：

1. 先给当前 store 留一个 snapshot
2. 再把 API 指到一个新的 store 文件路径
3. 让默认 dev seed 在新文件上重新生成可演示的基础数据

这样可以在不删文件的前提下，得到“新的演示环境”和“可回退的旧快照”。

## 3. 当前默认 store

默认职位 store 路径：

```bash
tmp/api-job-posting-store.json
```

当前运行时可通过环境变量覆盖：

```bash
NUNYI_API_JOB_POSTING_STORE_FILE=/absolute/path/to/demo-store.json
```

## 4. 演示前安全 snapshot

先为当前默认 store 留一份快照：

```bash
mkdir -p tmp/job-demo-snapshots
cp tmp/api-job-posting-store.json tmp/job-demo-snapshots/job-demo-before-reset-$(date +%Y%m%d-%H%M%S).json
```

这一步是复制，不是删除。若默认 store 还不存在，可以跳过复制，直接进入下一步。

## 5. 安全 reset：切到一个新的 store 文件

推荐为每次演示准备一个新的 store 文件，而不是清空旧文件：

```bash
mkdir -p tmp/job-demo-snapshots
PORT=3001 \
NUNYI_API_JOB_POSTING_STORE_FILE="$PWD/tmp/job-demo-snapshots/job-demo-fresh-$(date +%Y%m%d-%H%M%S).json" \
pnpm --filter @nuanyi/api start:dev
```

这样启动后：

1. `JobPostingRepository` 会在新路径上创建一个新的本地 store
2. 默认 dev seed 会补出 `company-1` 和一条审核通过的“产品经理”职位
3. 旧的 `tmp/api-job-posting-store.json` 和旧 snapshot 都不会被覆盖

## 6. 生成新的演示职位链路

API 启动后，直接跑演示 smoke：

```bash
pnpm --filter @nuanyi/api smoke:job-demo-closeout
```

这会在当前新 store 文件里生成一条完整的演示链路：

1. 企业新建职位
2. 平台审核通过
3. 企业发布
4. 平台审核任务列表 `all/approved` 可见
5. 小程序公开职位 list/detail 可见

## 7. 验证当前是否真的切到了新 store

先查 health：

```bash
curl -s http://127.0.0.1:3001/api/v1/health
```

重点看：

1. `diagnostics[].key === "jobPosting.persistence"`
2. `runtimeProvider === "devFile"`
3. `devFilePersistenceEnabled === true`
4. `productionReady === false`

再跑 smoke：

```bash
pnpm --filter @nuanyi/api smoke:job-demo-closeout
```

预期：

1. health 为 200
2. admin audit task `all/approved` 非空
3. miniapp public list/detail 返回同一 `jobId`

## 8. 回到旧 snapshot

如果想回到某次历史演示数据，不需要覆盖文件，只要把 API 指回旧 snapshot：

```bash
PORT=3001 \
NUNYI_API_JOB_POSTING_STORE_FILE="$PWD/tmp/job-demo-snapshots/job-demo-before-reset-20260707-120000.json" \
pnpm --filter @nuanyi/api start:dev
```

这等价于“切换数据源”，不是“恢复覆盖写入”。

## 9. 已知限制

1. 这是本地 dev-file 演示策略，不是生产 reset 方案
2. 只适合单机单进程演示，不适合并发写入
3. 旧 snapshot 文件不会自动清理；如果需要删旧文件，必须由用户手动确认后处理
4. `jobPosting.persistence` 即使可用，也仍应保持 `productionReady=false`

## 10. 给用户验收前置自检的建议顺序

1. 用新的 `NUNYI_API_JOB_POSTING_STORE_FILE` 启动 API
2. `curl http://127.0.0.1:3001/api/v1/health`
3. 跑 `pnpm --filter @nuanyi/api smoke:job-demo-closeout`
4. 若 smoke 失败，再检查：
   - 当前 API 是否真的使用了新 store 文件路径
   - `jobPosting.persistence` 是否仍是 `runtimeProvider=devFile`
   - admin audit task list / miniapp public list/detail 是否命中当前 store
