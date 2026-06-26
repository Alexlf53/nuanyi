# 暖益 MVP

本仓库用于沉淀暖益 MVP 的产品需求、设计规范、参考资料和后续实现相关文件。

## 当前内容

- `DESIGN.md`：暖益小程序 UI 设计规范。
- `CONTRIBUTING.md`：协作、分支、提交和文件管理约定。
- `agent.md`：项目协作过程中的 agent 说明。
- `AGENTS.md`：后续 Agent 会话必须遵守的仓库级指令。
- `docs/architecture/public-foundation.md`：公共底座长期入口，说明哪些能力必须复用底座。
- `docs/checklists/public-foundation-adoption.md`：公共底座接入检查表。
- `packages/shared-kernel/README.md`：三端共享契约包的目标说明。
- `docs/`：项目文档与阶段性资料。
- `boss直聘功能参考/`：招聘产品交互与视觉参考截图。
- `暖益MVP需求清单-确认版.xlsx`：MVP 需求清单。
- `小程序MVP.xmind`：小程序 MVP 思维导图。

## 公共底座

暖益是三端招聘闭环产品，后续实现时默认优先复用公共底座，不在各端散落状态、权限、审核、投递、面试、线索、消息和日志规则。

公共底座阅读顺序：

1. `AGENTS.md`
2. `docs/architecture/public-foundation.md`
3. `docs/checklists/public-foundation-adoption.md`
4. `packages/shared-kernel/README.md`
5. `docs/superpowers/specs/2026-06-25-暖益公共底座设计.md`

## 协作约定

请优先阅读 `CONTRIBUTING.md`。提交前确认：

- 不提交账号、密钥、`.env` 或客户隐私信息。
- 不提交 `.DS_Store`、临时文件或本地构建产物。
- 需求、设计或范围变更需要说明对 MVP 优先级的影响。

## 推荐分支

- `docs/<topic>`：文档更新。
- `feature/<topic>`：功能或原型相关更新。
- `fix/<topic>`：问题修复。
- `chore/<topic>`：配置、流程和仓库整理。
