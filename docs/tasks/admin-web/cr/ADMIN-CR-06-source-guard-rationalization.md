# ADMIN-CR-06 Source Guard Rationalization

## 目标

只收敛线索模块中单个过大的源码断言文件，使它保留真实边界验证、删除已被现有运行时验收重复覆盖的文本断言，并降低后续维护成本。

## 只读范围

1. `apps/admin-web/src/features/platform-pages/leads/lead-pool.typecheck.ts`
2. 该文件直接 import 或读取的线索模块源码
3. 已有线索真实运行时验收脚本

不要读取或修改 session、RBAC、材料代理、官网线索、页面功能、API、共享契约或后续 CR 任务文件。

## 实施范围

1. 只处理 `lead-pool.typecheck.ts` 这一份超过 1000 行的 source guard；将其拆成少量按业务边界命名的验证文件，或删除可证明重复的断言。
2. 保留会阻止真实回归的边界：API query 参数、写操作读回、错误/403 消费、平台线索状态不泄漏到企业/小程序。
3. 不允许以删掉断言来放宽已有运行时行为；每个保留或迁移的边界必须能由现有或新增最小验证覆盖。
4. 不改 `leads-page.tsx`、API adapter、状态机、用户可见文案或请求行为。

## 验收

1. 原 guard 不再是单一超过 1000 行的文本断言文件。
2. 关键线索边界仍通过最小 source/runtime 验证。
3. 平台端 typecheck/build 与 `git diff --check` 通过。
4. handoff、commit 和工作树 clean。

## 边界

- 本项是独立 P1 清理切片；平台 P0 session/权限/材料任务仍等待 API 真源。
- 只处理一份 guard，不扩展到其他页面或其他大文件。
