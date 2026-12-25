---
name: dvs-docs
description: 查询 DVS 开放世界角色卡设计、剧情编写、编辑器与工程 YAML、作者手册、API、场景说明和示例。用于厘清整卡分工、网状叙事、节点设计、接口签名、回调契约、世界书标签与宏、剧情构建、数据迁移或运行行为。
---

# 查询 DVS 文档

先明确要查的接口、行为或作者操作，先用[作者导航](references/dvs-index.md)或下面的入口定位，只读取有关章节。资料说明能力和用法，不代表用户当前卡片已经完成接入或真实验证。

| 问题 | 入口与检索词 |
| --- | --- |
| 全部标签、内容宏及大小写要求 | [标签与宏速查](references/dvs-api.md#标签与宏速查)：DVS、DVS_DATA、DVS_FILTER、DVS_PLOT |
| 新卡接入、SQL 初值、脚本配置和首次运行 | [作者手册](references/dvs-author-guide.md)：DDL、INIT、注册；[统一表声明](references/dvs-api.md#注册与查询)：dvsTableOptions、useVersion |
| 精确接口、参数、返回值和限制 | [按名称查找](references/dvs-api.md#按名称查找)：getState、transaction、narrativePrepare、beforeGen、preUpdate、onRegistrationChange |
| 注册随卡扩展、提供宏与历史 EJS、展示胶囊 | [作者扩展接口](references/author-extension-api.md) |
| 规划开放世界与 DLC，划分业务表、记忆、编剧和本轮规划的职责 | [开放世界角色卡设计指南](references/open-world-design.md) |
| 设计或审阅剧情线、角色线、节点触发、玩家选择、时间推进和跨线判定 | [剧情编写指南](references/story-writing.md) |
| 打开、暂存、保存工程，用桌面版或命令行构建剧情、调试开发卡 | [剧情编辑器作者手册](references/story-editor.md) |
| 查找线、节点、连线、开局的字段与引用 | [剧情工程 YAML 格式参考](references/story-yaml.md)、[渡口源工程](assets/dvs-story/README.md)。修改工程时用 `dvs-story` |
| 在编剧节点配置剧情对话或接入自定义组件 | [剧情交互](references/generation-interception-api.md#在剧情编辑器使用组件) |
| 注册生成拦截组件、读取世界书、请求模型 | [生成拦截接口](references/generation-interception-api.md) |
| 筛选世界书与表格、规划剧情、重做输入增强 | [输入增强接口](references/input-enhancement-api.md) |
| 新增表、固定计算、筛选规划或悬浮状态栏 | [场景导航](references/dvs-scenarios.md) |
| 制作压缩发布副本 | [压缩与分发](references/compression-guide.md)，工具在 `dvs` 包内 |
| 旧标签和配置如何转换 | [旧卡转换](references/migration-guide.md)：共用规则、默认配置、版本、导入包 |
| 需要查看完整可编辑文件 | [最小卡](assets/dvs-minimal-card/README.md) |

## 内部表

涉及内部表的用途、声明、DDL／初始化标签，或宏、state、EJS 的访问写法时，读取[内部表](references/dvs-api.md#内部表)独立章节。该章集中对照普通表、角色卡内部表与扩展内部表；按其中的声明来源和访问入口给出示例。

## 回答或支持开发

1. 先给结论和适用条件，附包内具体文件与章节；必要时给最小片段，不把整篇手册复制进回复。标签示例遵循速查中逗号与分号的不同用法。
2. 分清提示词副本、待写入数据与已保存状态；区分新聊天初始化、旧聊天迁移以及仅改标签的转换。
3. 文档没有说明或明确未实现的能力如实指出，不猜测 API。用户文件和文档不一致时先指出差异，再按已授权范围处理。
4. Helper 的直接 SQL、保存和错误细节由配套 `st-sqlite-scripting` 资料提供。不要用直接 SQL 绕开 DVS 的日常楼层管理。

安装时保留 `source.json` 的 `requires` 所列资料包。这里只负责查询与解释，不因查阅资料自动部署、修改卡片或操作聊天数据。

来源见 `source.json`，署名与许可见 [NOTICE](NOTICE.md) 和 [LICENSE](LICENSE)。
