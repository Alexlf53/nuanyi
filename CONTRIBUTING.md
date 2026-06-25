# 贡献说明

本仓库用于管理暖益 MVP 的产品文档、需求资料、汇报材料和后续实现相关文件。

## 分支规范

建议使用以下分支命名：

- `docs/<topic>`：文档更新
- `feature/<topic>`：功能或原型相关更新
- `fix/<topic>`：问题修复
- `chore/<topic>`：整理、配置、流程类更新

## 提交信息

建议使用简短清晰的提交信息：

```text
docs: update mvp scope report
feat: add enterprise review flow draft
fix: correct interview status wording
chore: add github templates
```

## Pull Request 要求

提交 PR 前请确认：

- 改动范围清晰，避免混入无关文件。
- 没有提交 `.env`、`.env.local`、账号、密钥或客户隐私信息。
- 文档中的路径、日期、阶段描述保持一致。
- 如果修改了需求范围，需要说明对 P0/P1/P2 的影响。
- 如果新增输出物，需要说明来源和用途。

## 文件管理原则

- `docs/prd/` 保存核心产品资料。
- `docs/superpowers/` 保存协作过程中的设计说明和计划。
- `output/`、`outputs/` 可保存需要交付或追溯的阶段性产物。
- `tmp/` 只放临时文件，默认不纳入版本管理。

## 删除文件

删除文件前先确认是否仍被文档引用。不要批量删除文件或目录；如需清理多个文件，请逐个确认路径后处理。
