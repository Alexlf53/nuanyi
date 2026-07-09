# 小程序当前快照

更新日期：2026-07-09

用途：小邓/小程序会话恢复时优先读本文件。完整任务正文去 `handoffs/`，本文件只保留稳定恢复信息。

## 1. 当前状态

| 项目 | 状态 |
| --- | --- |
| 负责人 | 小邓 |
| 线程 ID | `019f1ce4-f224-7732-8032-6c25adce874c` |
| 长期 cwd | `/Users/hada6/.codex/worktrees/44ee/MVP` |
| 当前范围 | `apps/mp` 小程序长期工位 |
| 当前关注模块 | `简历编辑`、`我的投递`、`公开职位列表`、`职位详情`、`残疾证认证`、`我的` |
| 当前文档模式 | 单包正文写入 `docs/tasks/mp/handoffs/`；`task-handoff.md` 只保留摘要与索引 |
| 预览目录 | `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin` |

## 2. 硬规则

1. 只在小程序长期 cwd 内切新分支，不复用别的会话分支或 worktree。
2. 涉及共享状态、DTO、权限、日志、流程、字段字典，先走公共底座。
3. 完成前必须更新 `docs/tasks/mp/task-handoff.md`，并新增当轮 `handoffs/*.md`。
4. 未消费字段先写文档 stop line，不默认补 guard。
5. 是否重建或重启服务，按 handoff 协议逐包判断，不在这里记录临时验收状态。

## 3. 当前稳定口径

1. 小程序职位公开链优先完成列表、详情、投递前检查、投递记录主流程，不扩标准岗位编码展示。
2. 残疾证认证以提交、状态同步、驳回后重提提示为主线，不补未来上传/审核分支的 guard。
3. 简历编辑和投递记录只做主流程可理解性收口，不新增状态机或本地业务判断。
4. 在线简历完整编辑主链路已切到真实分段保存；附件简历当前只接本地选文件与格式/大小校验，等待上传地址。

## 4. 恢复阅读顺序

1. `AGENTS.md`
2. `docs/lead/handoff-protocol.md`
3. `docs/tasks/mp/current-snapshot.md`
4. `docs/tasks/mp/task-handoff.md`

- 最近完成：在线简历完整编辑主链路已切到真实分段保存；附件简历已接 metadata 上传 API，并回流显示上传数量；真实二进制上传与下载仍待后续 material/file seam。

- 最近完成：面试状态口径已收成待确认 / 待面试 / 通过 / 未通过 / 异常；接受/拒绝动作会回流到新口径。
