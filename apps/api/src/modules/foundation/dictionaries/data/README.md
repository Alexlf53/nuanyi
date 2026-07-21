# 行政区划数据

- 来源：`modood/Administrative-divisions-of-China` 的 `dist/pca-code.json`
- 固定版本：`2025-12-27`
- 覆盖：省级、市级、区县级；东莞、中山等直辖镇街保留来源九位代码，仍归为第三级。
- 更新：替换 JSON 后更新 `administrativeDivisionSourceVersion`，执行 `pnpm --filter @nuanyi/api administrative-divisions:sync`。

该数据来源采用 WTFPL；同步脚本会以行政区划代码 upsert，并停用新来源中已不存在的记录。
