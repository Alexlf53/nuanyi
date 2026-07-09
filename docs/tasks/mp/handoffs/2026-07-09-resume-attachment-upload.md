# 小程序附件简历真实上传接入

更新日期：2026-07-09
分支：`docs/mp-standard-job-code-display-audit-20260708`

## 1. 主题

- 主题：`附件简历从本地选择推进到真实 API metadata 上传`
- 目标：复用上一包的附件选择入口与格式/大小校验，把合法文件接到 `POST /api/v1/miniapp/resume/attachments`，并把返回的附件信息回流到简历首页与编辑页。

## 2. 改动点

1. resume API seam 补齐附件上传：
   - `apps/mp/src/adapters/miniapp-resume-api.ts`
   - 新增附件上传 POST seam，复用现有 session header 与 request boundary。
2. mapper 补齐附件 view model：
   - `apps/mp/src/adapters/miniapp-resume-mapper.ts`
   - 增加附件上传 request dto、附件 view model 和文件大小格式化。
3. 编辑页接真实附件上传：
   - `apps/mp/src/pages/resume/edit.vue`
   - 继续复用 `chooseMessageFile` 与 `pdf/doc/docx <= 10MB` 校验；合法后调用真实 API。
   - 上传成功后刷新当前简历数据；失败给中文提示并保留重试入口，不伪造成功。
4. 首页回流展示：
   - `apps/mp/src/pages/resume/index.vue`
   - 附件区块改为展示“已上传 N 份附件简历”及当前 API 只同步 metadata 的说明。

## 3. 边界与缺口

1. 本轮未改 API / shared-kernel / 企业端 / 平台端 / 官网。
2. 当前 API 只接收 `fileName/fileType/fileSize`，所以本轮只同步附件 metadata；真实二进制上传、存储和下载仍待后续 material/file seam。
3. 本轮不做附件预览、删除、多附件管理。

## 4. 验证

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

结果：通过；`build` 仍有既有 Sass legacy warning，非本轮阻断。

## 5. 服务与预览

- 本轮包含小程序运行时代码改动；若需要人工验收，应重新构建小程序产物。
- 预览目录：`/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`
