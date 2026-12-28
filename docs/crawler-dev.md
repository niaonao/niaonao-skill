# crawler-dev | JCrawler 爬虫开发

[返回技能目录](../README.md) · [技能定义与代码模板](../crawler-skill/crawler-dev-SKILL.md)

在使用 Speedy（基于 Scrapy 二次开发）的 JCrawler 项目中，根据需求或接口文档开发、维护爬虫。技能会读取同项目的参考实现，沿用现有的认证、请求头、数据库会话和任务队列配置。

## 准备信息

提供目标项目 `sites/{project}/`、平台前缀、业务名称和接口文档路径。文档应包含请求参数、响应字段、成功码、业务规则及分页方式。只有页面地址时，可先用 [crawler-recon](crawler-recon.md) 生成 SOP。

**示例请求**

> 读取京准通 CID 订单明细的 SOP，在指定的 JCrawler 项目中新增爬虫。按文档核对分页和订单唯一键，生成建表语句、采集代码和调度配置，完成本地自检。

## 开发顺序与交付文件

先阅读 `doc/{platform}/` 下的需求文档，再查阅同项目的相似 Spider、`items.py` 和 `task_queues/__init__.py`。以下文件路径相对于 `sites/{project}/`。

| 顺序 | 交付内容 | 用途 |
| --- | --- | --- |
| 1 | 建表 DDL | 确定表结构、业务唯一键和更新时间索引，按需回填需求文档。 |
| 2 | `items.py` | 追加继承 BaseItem 的数据模型，指定入库表和唯一键。 |
| 3 | `task_queues/{spider}.py` | 定义队列名称和任务设置，由项目自动发现。 |
| 4 | `spiders/{spider}.py` | 构造请求、校验响应、解析字段并产出 Item。 |
| 5 | `jobs/add_task.py` | 在现有 Job 类中追加按账号和业务日期发布任务的方法。 |
| 6 | `deployments.yml` | 补充服务、定时任务和死信队列监控配置。 |

## 关键业务规则

- **字段与去重**。业务字段默认用 VARCHAR 保留原始值。根据一条记录的业务含义确定唯一键，确保 DDL 和 Item 的定义一致。
- **分页**。将页码保存在任务体中，解析第一页后根据总记录数派发剩余页面的任务。
- **列表与详情**。需要逐条获取详情时，用 `next_spider` 区分阶段，让详情子任务优先处理。
- **异常处理**。按接口文档判断成功码，检查登录凭据、JSON 解析和业务错误，保留可定位失败任务的信息。

## 本地检查

在 JCrawler 项目根目录替换占位符后执行语法检查。需要本地调试时，将对应 Spider 的 DEBUG 设为 True。

~~~powershell
python -m py_compile sites/{project}/spiders/{spider}.py
python -m sites.{project}.spiders.{spider}
~~~

交付时核对需求字段是否全部入库、唯一键是否能区分记录、分页是否覆盖全部数据，以及服务、定时任务和死信监控是否齐全。完整检查项见[技能定义](../crawler-skill/crawler-dev-SKILL.md)。
