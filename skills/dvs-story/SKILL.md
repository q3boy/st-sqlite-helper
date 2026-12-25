---
name: dvs-story
description: 创建、修改或检查 DVS 编剧的剧情工程及独立 DLC，包括剧情线、角色线、事件、分支、开局、剧情对话与交互组件。用桌面包的 CLI 构建开发包 ZIP 或 DLC 世界书，交付可在编辑器继续修改的 YAML。
---

# 编辑 DVS 剧情工程

先读工程内的 `AGENTS.md`、创作说明及本次涉及的线、开场和组件声明，再查[工程 YAML 参考](../dvs-docs/references/story-yaml.md)对应章节。工程根目录含 `project.yaml` 和 `story/index.yaml`。前者登记工程标识、配置和开场，后者登记线。导入包标有 `imported: true`，只读查阅原卡和 `metadata/` 中的声明。

## 修改源文件

1. 以磁盘上的文件为准。作者正在桌面编辑时，先让作者保存交接。「已暂存」只写入工程的 `.dvs-story/working.sqlite`。直接修改工程文件，无需操作编辑器窗口或读取暂存库。
2. 核对来源事件、结果、目标及受影响的触发器和表达式。保留已有工程 UUID 和对象 ID。修改节点时同步节点文件、`nodes.yaml` 和 `links.yaml` 中受影响的部分。改名还要检查按名称引用的表达式。草稿线不参与运行。
3. 例如在[渡口示例](../dvs-docs/assets/dvs-story/README.md)的副本中，按[登船前查验船票](../dvs-docs/references/story-yaml.md#登船前查验船票)新增普通事件，写清经过和完结判据，调整画布位置。将「放行」路径的目标改为该事件，从它的完成端口接到「登船」。保留「停航 → 改走陆路」，核对没有绕过验票的旧直连。

## 制作独立 DLC

在 `exts/<包名>/` 创建或修改目标包，沿用原卡 `cardId`。从开发包 ZIP 展开的工程用随附资料和公开声明。按[增补原卡属性](../dvs-docs/references/story-yaml.md#增补原卡属性)只写需要覆盖的字段，新增项使用自己的 ID。引用只查原卡和本包，核对与其他已载入包的同名节点和原实体占用。需要恢复继承时移除覆盖，保留作者有意清空的值。

## 按需求配合其他能力

- 只写验票经过时用普通事件。需要持久保存票据或修改已有表时，配合 `dvs-data-model`，按[数据结构](../dvs-docs/references/data-model-guide.md)同步注册、DDL、开场初值及已有聊天迁移。
- 要玩家当面作答时，优先配置内置「剧情对话」。需要自定义验票界面时配合 `dvs-generation-interception`，按[剧情组件接口](../dvs-docs/references/generation-interception-api.md#在剧情编辑器使用组件)提供 `trigger: "story"` 的元信息和实现，在工程登记组件并配置节点参数与结果。可参考[面试](../dvs-docs/assets/story-interview/interview.json)和[购物](../dvs-docs/assets/story-shopping/shopping.json)目录。普通 `preNarrativeUi` 按玩家输入触发，不能代替剧情入线。

## 构建和交付

按[构建和调试](../dvs-docs/references/story-editor.md#构建和调试)使用与插件同版本的桌面包。核对各开场白都有对应模板。用同一解压目录里的 Bun 和 CLI 读取已保存工程。以下命令构建开发包 ZIP。

```powershell
$desktop = 'D:\工具\dvs-story'
$card = 'D:\卡片\渡口'
& "$desktop\bun.exe" "$desktop\build.mjs" --card-dir $card
```

检查退出码和 `dist/<工程名>[-v版本].zip`。公开渡口练习交付开发包，另做 DLC 时再交付对应世界书。整卡构建另需原卡作者的制卡环境，试卡须有匹配的可导入卡。

交付 DLC 时在同一条命令后分别加 `--dlc '渡口补给' --mode debug` 和 `--dlc '渡口补给' --mode player`，包名换成目标目录名。核对 `dist/<工程名>-<包名>[-v版本]-调试.json` 和 `dist/<工程名>-<包名>[-v版本].json`。导入的只读原卡直接构建 DLC。

交付修改的源文件、分支变化、构建模式和实际检查结果。作者在 `dvs-story.exe` 重新打开工程目录，出现草稿冲突时先保留需要的编辑，再选「使用磁盘版本」查看外部修改。未执行的构建、整卡打包和酒馆试用分别说明。

安装时一同保留 `source.json` 中 `requires` 列出的资料包及其依赖。署名与许可见 [NOTICE](NOTICE.md) 和 [LICENSE](LICENSE)。
