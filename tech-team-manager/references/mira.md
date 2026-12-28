# Mira 空间操作

1. 使用当前环境的 Mira 操作技能和 mirasim 工具，查阅实际的 list、describe 返回。连接外部服务时先查 getConnectionStatus，分别确认来源、授权和运行状态。多空间先核实目标，不能将本机扫描结果用于另一台主机。
2. chatOpen 读取当前请求人和可见频道，chatAssistants 读取岗位、UID、canEdit、job、skills、effort、chatEffort、disabled、runnable 和 workdir。只查看任务涉及的字段。读取目标助手工作区 TECH_TEAM.md（存在时）。角色表和频道成员分别核对，检测重名、遗漏及错误关联。无指定项目时保留跨项目工作区。
3. 只读目录可用 mirasim ui-cli agents、catalog --agent ID 和 chat assistants options --agent ID。模型 ID、标签、档位、账号路由分别核实。自定义 ACP 的模型后缀、独立 effort 和实际模型版本分开检查。不要复制源机本地补丁。缺少推理等级时确认替代安排。
4. 写入前备份被改助手的可恢复字段到本机私有工作目录。chatAssistantsSave 的 upsert 使用实际 id，不能把 uid 当 id。按当前接口过滤只读字段。已有助手保留其他设置。若 staff.role 与 job 同步管理，一并核对。技能只绑定已发现的名称。新助手使用未占用的稳定标识并回读真实 uid。没有明确授权不切换账号或开通付费服务。
5. 已授权建立跨项目频道时，先核对同名频道。chatRoomCreate 不绑定单项目 workspace，分开指定人类成员和助手，遵循本机字段格式。已有频道使用 chatRoomUpdate 增量补齐，不移除原有成员。若用户明确要求 Mira Bot 代办，使用 chatPost 在其私聊通过 mentions 指定核实后的 UID，复查完成结果，不重复建群。用户未要求时不发群消息。聊天助手间使用平台任务派发机制。普通会话依实际 UID 和 mentions 派发。遵守请求人授权。
6. 在目标助手工作区维护 TECH_TEAM.md，记录岗位、职责、派发 UID、优先级、替补与验收，保留原有自定义内容。同步时只写发生变化的部分。用另一次 chatAssistants 和 chatOpen 回读，对比非目标字段。若仅核验配置，不能宣布已验证真实调用。