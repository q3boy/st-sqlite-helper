# DVS 作者导航

新卡从[青禾书店](../assets/dvs-minimal-card/README.md)开始。[作者手册](dvs-author-guide.md)带你读一次对话的变量回包，再给物品增加备注。查已有工程时，按文件或方法去[接口索引](dvs-api.md#按名称查找)，按改造目标去[场景指南](dvs-scenarios.md)。

| 当前任务 | 操作与示例 | 核对规则 |
| --- | --- | --- |
| 增加表、改字段、保留旧数据 | [数据结构](data-model-guide.md) | [开场初值](dvs-api.md#为角色卡准备-sql) · [旧聊天迁移](dvs-api.md#角色卡升级) |
| 隐藏字段、算数值或写回结果 | [数据加工](data-processing-guide.md) | [准备和更新回调](dvs-api.md#数据准备和更新回调) |
| 减少正文资料、安排剧情、回忆经历 | [雨天读物与书签](input-enhancement-guide.md#雨天读物与书签) · [记忆](memory-guide.md) | [输入增强接口](input-enhancement-api.md) |
| 加入日志模块、历史模板或楼层展示 | [随卡扩展](author-extension-guide.md) · [悬浮状态栏](statusbar-guide.md) | [作者扩展接口](author-extension-api.md) |
| 玩家输入后先确认访客资料 | [生成拦截](generation-interception-guide.md) · [原生组件](../assets/dvs-pre-narrative-ui/README.md) | [生成拦截接口](generation-interception-api.md) |
| 转换旧标签、发布、排查 | [旧卡转换](migration-guide.md) · [压缩与分发](compression-guide.md) | [按现象检查](setup-guide.md#按现象检查问题) |

## 剧情作者

先用[开放世界角色卡设计指南](open-world-design.md)决定数据、记忆和剧情怎样分工，再用[剧情编写指南](story-writing.md)安排人物、时机和玩家选择。需要在剧情节点提问时，按[剧情对话](story-editor.md#编写一场剧情对话)设置场次。

复制[渡口源工程](../assets/dvs-story/README.md)，按[编辑器手册](story-editor.md)加验票、保存并重开。直接改文件查[YAML 参考](story-yaml.md)，交给 AI 可用[剧情 skill](skill-usage.md#让-ai-修改剧情工程)。开发包和 DLC 用配套桌面包构建，试卡另需[可导入的角色卡](story-editor.md#在酒馆试走分支)。
