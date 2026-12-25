# 使用导航

SQLite Helper 为酒馆助手脚本提供数据库。DVS 在它上面保存每条回复的角色卡状态。第一次使用先[安装扩展并完成自动设置](../../st-sqlite-scripting/references/helper-usage.md)。

| 你想完成的事 | 起点 | 做完怎样核对 |
| --- | --- | --- |
| 写一个能记住当前聊天的脚本 | [笔记示例](../../st-sqlite-scripting/assets/helper-notes/README.md) · [脚本开发指南](../../st-sqlite-scripting/references/helper-author-guide.md) | 停用写入脚本，重开后只查本次文字 |
| 做第一张 DVS 卡 | [导入青禾书店](../assets/dvs-minimal-card/README.md) · [作者手册](dvs-author-guide.md) | 看林溪是否真的送出书签，对照更新前后数量 |
| 改已有卡、升级旧聊天、查方法或错误 | [DVS 作者导航](dvs-index.md) · [场景指南](dvs-scenarios.md) · [接口索引](dvs-api.md#按名称查找) | 用原有回复和新聊天分别检查 |
| 设计整卡或编写剧情 | [开放世界](open-world-design.md) · [剧情编写](story-writing.md) | 推演玩家接受、拒绝或不在场时的后果 |
| 改分支或做 DLC | [渡口工程](../assets/dvs-story/README.md) · [编辑器手册](story-editor.md) · [YAML 参考](story-yaml.md) | 重开确认验票路径，构建开发包与独立世界书 |
| 让 AI 修改工程 | [安装配套 skill](skill-usage.md) | 检查源文件、版本和实际生成物。安装扩展不会自动安装 skill |
| 随卡发布 | [安装引导脚本](installer-guide.md) · [压缩与分发](compression-guide.md) | 从发布副本核对脚本和绑定世界书 |

## 玩家

沿用推荐设置，第一次玩 DVS 卡时[保存一份模型配置](../../st-sqlite-scripting/references/helper-usage.md#安装后的首次使用)。需要查看或清理数据、排查启动和保存失败时，查[数据管理与故障处理](../../st-sqlite-scripting/references/helper-data.md)。

## Helper 脚本作者

按需查[固定代理与防抖](../../st-sqlite-scripting/references/helper-api.md)、[SQL 与事务](../../st-sqlite-scripting/references/helper-sql.md)、[调用等待与恢复](../../st-sqlite-scripting/references/helper-recovery.md)和[错误说明](../../st-sqlite-scripting/references/helper-errors.md)。类型入口为扩展包的 `types/sqlite-helper.d.ts`。

## DVS 卡片作者

[DVS 作者导航](dvs-index.md)按改造任务列出教程、接口和例子。使用扩展包的 `types/dvs.d.ts` 和配套 Helper 声明。

## 共同限制

插件启用且存储就绪时，单人聊天的新分支或检查点会复制已有聊天库。源聊天无库时，副本首次使用才建库。TauriTavern 的复制在酒馆保存副本后接入，失败时请核对结果。已有旧聊天库在首次可写准备时按酒馆 `integrity` 迁移。当前不支持群聊、跨库事务或多设备同步。角色编号只保存在当前存储的管理库中；复制角色得到新文件名，作为新角色独立登记，不复制数据库。其他方式复制聊天时的独立编号、导入聊天的编号处理和完整备份恢复尚未提供。完整版本 6 管理结构首次可写使用时自动升级，旧聊天库逐个按需迁移。DVS 作者的业务表版本迁移另按作者手册操作。数据库查询成功只证明当前内存可读，不能代替重新打开文件后的保存读回；操作细节见[文件、升级与备份](../../st-sqlite-scripting/references/helper-data.md#文件升级与备份)。
