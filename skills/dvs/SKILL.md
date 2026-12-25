---
name: dvs
description: 用于 DVS 新卡接入、已有卡调整、剧情工程与其他开发场景选择、记忆扩展配置和跨文件检查，也可按文件清单压缩普通角色卡或 DVS 卡的世界书和角色脚本。
---

# 开发 DVS 角色卡

先读卡片现有文件，确定需要随剧情变化的数据和本次交付。新卡从[接入场景](references/setup-guide.md#新建卡片或接入-dvs)开始，按需参考[最小卡](assets/dvs-minimal-card/README.md)；已有卡沿用其设定和文件组织。用户已指定单一任务时，只处理该任务涉及的部分，无需重做整张卡。

## 按改动读取

| 本次需求 | 指导 |
| --- | --- |
| 开发随卡扩展，或把现成扩展接进卡片 | 使用 `dvs-author-extension`，按[随卡扩展](../dvs-docs/references/author-extension-guide.md)接入模块和配套条目 |
| 增加表或修改字段、业务键 | [新增数据表](../dvs-docs/references/data-model-guide.md#新增数据表)、[修改字段或业务键](../dvs-docs/references/data-model-guide.md#修改字段或业务键) |
| 派生描述、固定计算或事件结算 | [加工正文数据与计算结果](../dvs-docs/references/data-processing-guide.md#加工正文数据与计算结果) |
| 在按钮或脚本中调用玩家的模型生成摘要等文本 | [独立调用模型](../dvs-docs/references/dvs-api.md#独立调用模型)，无须注册角色卡 |
| 编辑剧情线、事件、连线、开局或构建剧情 | 使用 `dvs-story`，按[编辑器手册](../dvs-docs/references/story-editor.md)和[工程 YAML](../dvs-docs/references/story-yaml.md)从根目录的 `project.yaml` 和 `story/index.yaml` 定位已保存工程 |
| 让输入增强模型筛选资料或规划本轮剧情 | [筛选资料与剧情规划](../dvs-docs/references/input-enhancement-guide.md#筛选资料与剧情规划) |
| 为卡片启用记忆、选择记录模块或指定时间地点写法 | [为角色卡配置记忆](references/memory-guide.md) |
| 让玩家在剧情节点与人物交谈，按问答结果选择后续分支 | 使用 `dvs-story` 配置[编剧内置剧情对话](../dvs-docs/references/generation-interception-api.md#在剧情编辑器使用组件) |
| 按玩家输入在正文前确认人设、购物或选择选项 | 使用 `dvs-generation-interception` [制作生成拦截界面](../dvs-docs/references/generation-interception-guide.md#制作生成拦截界面) |
| 制作或修改悬浮状态栏 | [制作悬浮状态栏](../dvs-docs/references/statusbar-guide.md#制作悬浮状态栏) |
| 转换旧标签和默认配置 | [旧卡升级](../dvs-docs/references/migration-guide.md)，使用本包 `scripts/dvs-card-migrate.mjs` |
| 压缩普通角色卡或 DVS 卡的世界书、DDL、INIT 或角色脚本 | [压缩世界书条目](#压缩世界书条目) |
| 初值、更新或显示不符合预期 | [按现象检查问题](references/setup-guide.md#按现象检查问题) |

## 压缩世界书条目

按卡片原有方式打包后，用随包的 `scripts/dvs-card-compress.mjs` 从原卡生成发布副本。保留明文工程、原卡和安装引导脚本，核对清单中的条目与脚本。普通角色卡也可直接使用。清单、命令和玩家端还原步骤见[压缩操作说明](references/compression-guide.md#压缩随卡分发的世界书正文)。

## 完成卡片接入

1. 分开静态设定和动态状态，明确字段含义、单位、初值、业务键及变化规则。固定公式由代码计算；只有需要临时事件输入时才使用虚拟表。
2. 同步 DDL、各开场白 INIT、注册声明、世界书规则与宏。用 `dvsTableOptions` 分别选择默认可见性和历史保存方式；真实表以 `rid` 区分行版本，业务键只要求在一份状态中唯一。已有聊天按更高版本迁移，保留有版本表的历史关联，无版本表按两槽位规则处理。
3. 新卡使用 `[DVS:…]` 标签：多个范围用逗号连接，范围与用途用分号分隔，例如 `[DVS:正文,后处理;可筛选]`。默认脚本变量使用 `{ "dvs": { "enabled": true } }`。只保留一个业务注册脚本，提供 `narrativePrepare` 和 `beforeGen`；准备回调使用收到的本轮起点。完整步骤查[作者手册](../dvs-docs/references/dvs-author-guide.md)，准确签名查[接口参考](../dvs-docs/references/dvs-api.md)。
4. 只实现本次需要的筛选、规划、结算或界面。按所选场景同步相关文件，再核对源文件与导入包；旧写法转换不会自动更新打包工具、版本号或生成卡包。

## 交付

交付可编辑文件及实际检查结果。分别说明新聊天初始化、已有聊天迁移和生成包状态；静态或模拟检查不等于真实酒馆运行。此 skill 编写卡片及界面源文件，不自动部署、导入、配置密钥或操作现有聊天与数据库。

按 `source.json` 的 `requires` 同级安装配套资料包和它们的依赖。

来源见 `source.json`，署名与许可见 [NOTICE](NOTICE.md) 和 [LICENSE](LICENSE)。
