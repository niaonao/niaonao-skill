# disk-usage-excel | 磁盘占用统计

[返回技能目录](../README.md) · [技能定义](../disk-usage-excel/SKILL.md)

查找 Windows 磁盘或指定目录下占用空间最大的文件夹，生成可按层级查看的 Excel 报表。扫描只读，JSON 和 Excel 都应写入被统计磁盘以外的工作区。

**示例请求**

> 统计 C 盘各文件夹占用，深入分析最大的两个目录，把报表保存到 E 盘的 disk-reports，并说明哪些目录占用最多。

## 手动运行

需要 Windows、PowerShell 5.1 或更新版本、Python 3 和 openpyxl。扫描会话需要完整文件读取权限。Codex 中可优先使用捆绑的 Python。

以下命令从仓库根目录执行。示例扫描 C 盘，运行前请确认 E 盘可用，或替换为实际的非统计盘路径。

~~~powershell
New-Item -ItemType Directory -Path 'E:\disk-reports' -Force | Out-Null
powershell -NoProfile -ExecutionPolicy Bypass -File disk-usage-excel/scripts/collect_sizes.ps1 -Root 'C:\' -TopN 2 -OutJson 'E:\disk-reports\disk_sizes.json'
python disk-usage-excel/scripts/gen_excel.py 'E:\disk-reports\disk_sizes.json' 'E:\disk-reports\disk_usage.xlsx'
~~~

[统计脚本](../disk-usage-excel/scripts/collect_sizes.ps1)会打印实际 JSON 输出路径。建议显式指定路径并核对盘符，自动回退到 TEMP 时可能落在被统计盘上。[报表脚本](../disk-usage-excel/scripts/gen_excel.py)也支持旧版 JSON，缺失的字节数列留空。

## 如何阅读报表

以 `-Root` 指定的路径为第零层。报表包含第一层、第二层、第三至第六层深度分析和汇总，共 7 个工作表。检测到异常覆盖率时另加数据完整性告警表。

| 工作表 | 内容 |
| --- | --- |
| 第一层 | 根目录下最大的 10 个文件夹。 |
| 第二层 | 对第一层保留的每个文件夹，分别列出最大的 10 个子目录。 |
| 第三至第六层 | 沿第一层最大的 N 个目录深入分析，每个父目录各保留前 10 个子目录。`-TopN` 默认 2，可设为 1 至 10。 |
| 汇总 | 根目录、生成时间、筛选前第一层的全量大小和目录数。 |

目录表列出路径、GB、文件数和实际字节数，深度分析还标注所属第一层目录。排名按未舍入的字节数计算，同大小按路径排序。GB 按 1024³ 字节换算，保留两位小数。

脚本只递归扫描一次，缓存各层结果并跳过 junction 和 symlink。父目录大小包含所有子孙文件，核对时以字节列为准，父目录大小应大于或等于已展示子目录的合计。

## 权限与完整性

扫描前会探测当前用户的 `AppData\Local`、Documents、Desktop、Downloads，以及目标盘的 Users 和 Windows。读到 1 至 199 个文件时提示 LOW。目录不存在或完全读不到文件时标为 BLOCKED，默认以退出码 2 中止。先核对失败路径，只有明确接受不完整结果时才使用 `-Force`。

整盘扫描时，脚本用筛选前第一层总大小除以 Win32_LogicalDisk 报告的已用容量。查看 JSON 中的 `Validation.Verdict` 判断覆盖率。

| 结果 | 含义 |
| --- | --- |
| ok | 覆盖率在校验阈值内。 |
| suspicious-low | 已用容量大于 10 GB 且覆盖率低于 60%。 |
| suspicious-high | 覆盖率超过 105%。 |
| unknown | 未完成交叉校验。 |

统计采用文件逻辑长度，排除根目录直接包含的文件。硬链接、压缩文件和不可读系统目录都可能造成与磁盘已用容量的差异。扫描子目录时，脚本仍与整盘比较，此时覆盖率无法判断子目录扫描是否完整。
