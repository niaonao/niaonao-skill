# niaonao-skill

个人常用的 Codex 技能集合。点击技能名称查看使用场景、操作示例和交付内容。

## 技能目录

| 技能 | 简介 |
| --- | --- |
| [tech-team-manager](docs/tech-team-manager.md) | 在 Mira 等平台搭建、迁移和验收跨项目技术团队，按岗位分配模型、技能和共享额度。 |
| [disk-usage-excel](docs/disk-usage-excel.md) | 只读统计 Windows 磁盘或目录的文件夹大小，生成分层 Excel 报表。 |
| [crawler-recon](docs/crawler-recon.md) | 用 Playwright MCP 调研 JCrawler 目标页面的 XHR 接口，整理请求、响应和字段映射。 |
| [crawler-dev](docs/crawler-dev.md) | 根据接口文档，使用 Speedy 框架开发或维护 JCrawler 爬虫、任务队列和部署配置。 |

## 安装

在仓库根目录运行以下 PowerShell 命令，将包含 SKILL.md 的技能目录复制到对应客户端。示例安装 tech-team-manager，安装磁盘统计技能时将目录名换成 disk-usage-excel。

~~~powershell
# Codex
Copy-Item -Recurse .\tech-team-manager "$env:USERPROFILE\.codex\skills\"

# Claude Code
Copy-Item -Recurse .\tech-team-manager "$env:USERPROFILE\.claude\skills\"
~~~

两个 JCrawler 技能共用 [crawler-skill](crawler-skill/) 目录。按需将各自的定义文件放入同名技能目录，文件名改为 SKILL.md。

## License

[Apache License 2.0](LICENSE)
