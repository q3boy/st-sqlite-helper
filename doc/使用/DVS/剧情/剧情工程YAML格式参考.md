# 剧情工程 YAML 格式参考

直接读取、生成或修改剧情工程时，按本文查找字段和引用。编辑器操作见[剧情编辑器作者手册](剧情编辑器作者手册.md)。

| 要查的文件或改动 | 用哪段示例 |
| --- | --- |
| `project.yaml`、`story/index.yaml` | [文件树](#文件位置) · [最小工程](#最小示例) · [工程配置](#工程索引-projectyaml) |
| `nodes.yaml`、`节点/*.yaml`、`links.yaml` | [给渡口加验票](#登船前查验船票) · [事件](#事件节点-event) · [路径](#连线-linksyaml) |
| `story/openings/0.yaml` | [开场编号与前情](#开局-openingsnyaml) |
| `characterTable`、`calendar`、交互参数 | [角色表](#角色表-charactertable) · [历法](#历法-calendar) · [剧情对话](#内置剧情对话) |
| `exts/`、`overrides.yaml` | [增补原卡属性](#增补原卡属性) · [读入与保存](#读入与保存) |

## 文件位置

```text
角色卡目录/
  index.yaml                     角色卡源索引，位置可配置
  .dvs-story/working.sqlite      桌面编辑器自动创建的暂存库，不随剧情构建交付
  project.yaml                   工程 UUID、业务配置与开场编号
  functions/                     默认函数源码目录
  metadata/                      自动提取或导入的公开声明
  README.md、AGENTS.md、docs/    开发包 ZIP 附带的创作资料
  story/
    index.yaml                   线 ID 与名称
    <线名>.yaml                  一条线的资料
    <线名>/
      nodes.yaml                 节点 ID、类型、文件、坐标
      links.yaml                 指向本线的路径，以及备注连线
      节点/<标题>.yaml           单个节点的属性
    openings/<编号>.yaml         某个开场白的初始世界与事件
  exts/<包名>/
    project.yaml                 原卡 UUID 和扩展包 UUID
    story/index.yaml             本包新线与增补的原卡线
    story/<线名>.yaml            线资料或增补片段
    story/<线名>/                本包的节点、布局与路径
    story/<线名>/overrides.yaml  按 ID 增补原卡属性，可省略
```

例如把[渡口原卡](#最小示例)的草稿线转为正式线，在「放行」结果后接出[独立 DLC](剧情编辑器作者手册.md#从放行接出独立-dlc)。在 `exts/渡口补给/project.yaml` 填原卡的 `cardId` 和本包新生成的 `id`。

```yaml
cardId: 77da2aa1-bee6-4c16-ae60-d418eaa8213c
id: 3e303e04-415b-4636-84a1-15a49387fc59
```

`exts/渡口补给/story/index.yaml` 用 `extended: true` 表示沿用原线 ID。独立新线自行生成 ID，省略 `extended`。

```yaml
lines:
  - { id: dock-line, name: 渡口, extended: true }
```

增补片段的 `渡口.yaml` 只写 `kind: story`，线类型与资料由原卡决定。按下文格式写本包的 `nodes.yaml` 和节点文件。在本包的 `渡口/links.yaml` 写入通向新节点 `supplies` 的路径。来源用原卡事件 ID，完结值用该事件的结果名称。

```yaml
paths:
  - { id: to-supplies, target: supplies, inputs: [{ source: arrive, results: [放行] }] }
```

### 增补原卡属性

例如「渡口补给」要让船夫只在明确准许登船时放行，并在岸边提示备水。在 `exts/渡口补给/story/渡口/overrides.yaml` 写入以下内容。即使只改判据，也要在本包登记增补线，保留 `渡口.yaml`、`渡口/nodes.yaml`（`nodes: []`）和 `渡口/links.yaml`（`paths: []`）。没有新增节点或连线时相应列表留空。

```yaml
id: dock-line
events:
  - id: arrive
    outcomes:
      - name: 放行
        check: 'llm("船夫已明确准许登船，而非只说水情好转？")'
    addParagraphs:
      - id: shore-water
        name: 备水
        condition: 'true'
        text: 船夫提醒旅客在岸边灌满水囊。
    addArrangements:
      - id: remind-water
        title: 岸边提醒
        type: 明示
        condition: 'true'
        text: '[[P:备水]]'
```

条件段落需要从模板或安排中引用。这里用追加的「岸边提醒」展开「备水」，原事件的正文继续继承原卡。

原件按所在层级的 ID 查找，完结判据按所属事件和结果名称查找。只写改动字段，原卡更新时其余字段跟随新版。`body: ''` 表示清空正文，删除 `body` 表示继承。恢复后删掉只剩 ID 的记录、空列表和空的覆盖文件。新增项用新 ID 和完整定义，按列表顺序接在原项之后。

| 所在对象 | 可写字段 |
| --- | --- |
| 线 | `background`（剧情或人设）、`paragraphs`、`addParagraphs`、`addDatasets`。默认数据集和已有查询保持原样 |
| 线的 `judgments` | 判断节点的 `id` 和 `guard` |
| 线的 `events` | 事件的 `id`、`body`、单值的 `finish` 或多值的 `outcomes: [{ name, check }]`。开场、结局、绑定结果和完结模式沿用原卡 |
| 线或事件的 `paragraphs`、事件的 `arrangements` | 每项按 `id` 改 `condition` 或 `text`。条件填字符串 `'false'` 可以停用 |
| 事件的 `interaction.params` | 按参数名写完整的参数项，复杂值整体替换。用 `null` 移除参数，省略参数名则继承 |
| 事件的 `addParagraphs`、`addArrangements`、`addPaths` | 新条件段落、安排、直达原事件的路径。路径写 `id` 和 `inputs`。新增判断的路径仍随判断写在本包的 `links.yaml` |

例如原卡写过前情，后来选择不显示，DLC 只需把 `prefaceMode` 改为作者前情。原卡运行数据省略了未启用的前情正文，构建 DLC 时会把这次启用的正文一起交付。

各包只引用原卡和本包。两个包可从同一个原事件接出不同新节点。修改同一个原事件的不同字段、给它添段落或添进入路径都会占用这个事件。线上的数据集和段落占用该线。组合时还要保证全工程的线、节点和路径 ID 唯一，线名和同线节点标题分别唯一。冲突时按[扩展包操作](剧情编辑器作者手册.md#从放行接出独立-dlc)处理。

## 最小示例

以下八份文件组成一条能打开的草稿线。「抵达渡口」以「放行」完成后进入「登船」，以「停航」完成后进入「改走陆路」。新建独立工程时生成新的工程 UUID。

`project.yaml`

```yaml
cardId: 77da2aa1-bee6-4c16-ae60-d418eaa8213c
```

`story/index.yaml`

```yaml
lines:
  - id: dock-line
    name: 渡口
```

`story/渡口.yaml`

```yaml
kind: story
draft: true
```

`story/渡口/nodes.yaml`

```yaml
nodes:
  - id: arrive
    kind: event
    file: 节点/抵达渡口.yaml
    position: { x: 48, y: 86 }
  - { id: board, kind: event, file: 节点/登船.yaml, position: { x: 368, y: 20 } }
  - { id: walk, kind: event, file: 节点/改走陆路.yaml, position: { x: 368, y: 160 } }
```

`story/渡口/links.yaml`

```yaml
paths:
  - { id: to-boat, target: board, inputs: [{ source: arrive, results: [放行] }] }
  - { id: to-road, target: walk, inputs: [{ source: arrive, results: [停航] }] }
```

`story/渡口/节点/抵达渡口.yaml`

```yaml
title: 抵达渡口
body: 玩家询问今日能否过河，船夫给出答复。
role: { kind: opening }
completionMode: multi
finish: ''
outcomes:
  - { name: 放行, check: 'llm("船夫最终答复是准许登船？")' }
  - { name: 停航, check: 'llm("船夫最终答复是今日停航？")' }
```

`story/渡口/节点/登船.yaml`

```yaml
title: 登船
body: 玩家上船，由船夫送往对岸。
role: { kind: ending, when: any }
completionMode: single
finish: 'llm("玩家已经坐船抵达对岸？")'
outcomes: []
```

`story/渡口/节点/改走陆路.yaml`

```yaml
title: 改走陆路
body: 玩家沿陆路离开渡口。
role: { kind: ending, when: any }
completionMode: single
finish: 'llm("玩家已经沿陆路离开渡口？")'
outcomes: []
```

只需要空工程时，`project.yaml` 中写入 `cardId`，`story/index.yaml` 中写入 `lines: []` 即可。要直接构建，复制完整的[渡口工程](../../../../examples/dvs-story/README.md)。其中「渡口」已设为正式线，另有源卡索引、人物表和[开场白 0 的模板](../../../../examples/dvs-story/story/openings/0.yaml)。

## 登船前查验船票

在渡口工程的副本中，[抵达渡口](../../../../examples/dvs-story/story/渡口/节点/抵达渡口.yaml)的事件 ID 是 `arrive`。[连线文件](../../../../examples/dvs-story/story/渡口/links.yaml)中的 `to-boat` 用 `source: arrive`、`results: [放行]` 指向 `target: board`。按[节点索引](../../../../examples/dvs-story/story/渡口/nodes.yaml)把 ID 对回标题，就能看到这条路直达「登船」。

只改 `story/渡口/` 下的三份文件。保留 `project.yaml` 的 `cardId`、原线和已有节点的 ID。这样桌面版能继续定位原工程里的节点。

**新建 `节点/查验船票.yaml`。** 这是普通叙事事件。单值完成条件检查船夫的答复，光是拿出票还不能进入「登船」。

```yaml
title: 查验船票
body: 船夫接过玩家出示的船票，核对日期和目的地，告诉玩家票是否有效。
completionMode: single
finish: 'llm("船夫已经查验玩家出示的船票并明确确认有效？")'
outcomes: []
```

**修改 `nodes.yaml`。** 将原来的「登船」移到右边，给新事件腾出位置。保留停航分支。

```yaml
nodes:
  - { id: arrive, kind: event, file: 节点/抵达渡口.yaml, position: { x: 48, y: 86 } }
  - { id: check-ticket, kind: event, file: 节点/查验船票.yaml, position: { x: 368, y: 20 } }
  - { id: board, kind: event, file: 节点/登船.yaml, position: { x: 688, y: 20 } }
  - { id: walk, kind: event, file: 节点/改走陆路.yaml, position: { x: 368, y: 180 } }
```

**修改 `links.yaml`。** 把 `to-boat` 的目标改为 `check-ticket`，新增 `after-check`。若留下原来的直连，玩家仍可绕过验票。

```yaml
paths:
  - { id: to-boat, target: check-ticket, inputs: [{ source: arrive, results: [放行] }] }
  - { id: after-check, target: board, inputs: [{ source: check-ticket, results: [] }] }
  - { id: to-road, target: walk, inputs: [{ source: arrive, results: [停航] }] }
```

用[桌面包命令行](剧情编辑器作者手册.md#在桌面版或命令行构建剧情)构建已保存的工程。重开副本时，检查「放行 → 查验船票 → 登船」和「停航 → 改走陆路」两条路。把这个改法用到其他工程时，只合入相关节点和路径，保留其余节点、路径、备注及引用位置。

## 工程索引 `project.yaml`

线目录单独写在 `story/index.yaml`。必填的 `lines` 是 `{ id, name }` 列表，可以为空。保留稳定的线 ID，线名同时决定 `story/<线名>.yaml` 和 `story/<线名>/`。

| 字段 | 磁盘格式 |
| --- | --- |
| `cardId` | 必填。工程 UUID，首次通过编辑器保存时写入。移动卡目录、改名或编辑文件时保留。副本按目录独立暂存。需要从酒馆分别跳转到两个工程时，给独立副本使用新的 UUID。 |
| `name` | 可选。工程显示名，例如 `明末挽歌`。在编辑器清空时省略此字段，顶栏改用目录名。名称随开发包交付，工程目录由本机读取。 |
| `author`、`version`、`description` | 可选字符串。原卡与 DLC 各自在自己的 `project.yaml` 保存作者、版本和简介。DLC 名称取目录名。 |
| `imported` | 从开发包展开的原卡为 `true`，主剧情只读。 |
| `cardIndexPath` | 可选。角色卡源索引的 `.yaml` 或 `.yml` 路径，默认 `index.yaml`。相对路径以工程根目录为起点，例如 `../index.yaml`。系统选择框在无法表示为相对路径时（如 Windows 跨盘）保存绝对路径。 |
| `tables` | 可选。`{ name, keys, fields? }` 列表。`fields` 可列出向作者公开的字段名。表名唯一，`keys` 为有序的业务键名列表，键名非空且同表唯一。保存要求每张表至少有一个键。 |
| `characterTable` | 可选。[新建角色线的默认配置](#角色表-charactertable)，取自已登记的单业务键表。 |
| `world` | 可选。填写时包含 `dateFormat`、`timeFormat`、`placeFormat` 三个字符串，均可留空。字段记录格式提示，各开场的实际初始值写在开局文件。 |
| `calendar` | 可选。缺省时关闭历法。启用时填写下表中的全部字段。 |
| `pacing` | 可选。原卡开启历法后可用。开关 `enabled` 为布尔值。可省略的整数参数为预留百分比 `reservePercent`（默认 10，0 至 99）、不再预留的天数 `directDays`（默认 5，至少 0）、无日期时单轮最多跳过的天数 `maxSkipDays`（默认 5，至少 1）。 |
| `env` | 可选。原卡的[开局变量](../接口/DVS接口与进阶用法.md#开局变量)列表。每项含唯一名称 `name`、默认文本 `defaultValue` 和是否允许玩家修改的布尔值 `editable`。名称和默认文本均不能为空。例如 `env: [{ name: 主角姓氏, defaultValue: 裴, editable: true }]`。 |
| `eventRecordCompression` | 可选。缺省时 `incrementChars`、`triggerChars`、`targetChars` 依次为 `30`、`200`、`100`。自定义配置必须填写 `triggerChars` 和 `targetChars`，可单独省略 `incrementChars`。各值为正安全整数，且 `targetChars < triggerChars`。 |
| `openings` | 可选。互不重复的非负安全整数列表。编号 `N` 对应 `story/openings/N.yaml`，并绑定角色卡索引中位置为 `N` 的开场。 |
| `sources` | 可选。原卡的函数目录、组件声明路径和创作资料，见[资源示例](#角色卡索引与交互组件)。 |
| `interactionComponents` | 可选。工程内的纯声明 JSON 索引。导入的原卡按此索引读取公开组件。 |
| `dialogue` | 可选。分别用 `style`、`themes`、`views` 设置工程文风、简单界面的附加主题和自定义界面。见[内置剧情对话](#内置剧情对话)。 |

### 角色表 `characterTable`

以下是 `project.yaml` 中的表配置片段。

```yaml
tables:
  - name: 人脉
    keys: [姓名]
    fields: [姓名, 死亡]
characterTable:
  table: 人脉
  key: 姓名
  exitField: 死亡
  valueType: int
  activeValue: 0
  exitedValue: 1
```

填写 `characterTable` 时六项均必填。`table` 须匹配 `tables[].name`，`key` 须为该表唯一的业务键名，`exitField` 是非空的退场字段名。`activeValue` 和 `exitedValue` 分别为未退场值和已退场值，两者须不同。

| `valueType` | 两个值的 YAML 类型 | 未退场值与已退场值示例 |
| --- | --- | --- |
| `int` | 安全整数 | `0`、`1` |
| `text` | 字符串。看起来像数字的文本要加引号 | `"在世"`、`"身故"` 或 `"0"`、`"1"` |

编辑器[创建角色线](剧情编辑器作者手册.md#用角色表自动配置登场和退场)时将查询、节点和连线写入常规角色线文件。单独填写或修改此配置不会为已有角色线补节点。手写工程仍须提供线文件、节点和连线。省略此项即可关闭自动填写。

### 历法 `calendar`

| 字段 | 值 |
| --- | --- |
| `system` | `gregorian` 公历、`zhuanxu` 颛顼历、`sifen` 四分历、`dayan` 大衍历、`datong` 大统历、`shixian` 时宪历、`modern` 近代农历。 |
| `era` | `ce` 公元纪年、`era` 年号纪年、`ruler` 在位纪年。 |
| `clock` | 公历填 `24h` 或 `12h`，其他历法的「时辰」填 `historical-shichen`，「时刻」填 `historical-ke`，「时刻分」填 `historical`。 |
| `template` | 非空的日期显示模板，例如 `"{纪年}{数字年}年{闰月}{数字月}月{数字日}日"`。可用字段为 `{纪年}`、`{数字年}`、`{中文年}`、`{短年}`、`{闰月}`、`{数字月}`、`{中文月}`、`{雅月}`、`{数字日}`、`{中文日}`、`{短日}`。 |

政权和年号按开场填写。读取旧工程时，编辑器舍弃 `calendar.regime`，并舍弃含 `table` 字段的旧式 `world` 映射。新建工程使用上表字段。

### 角色卡索引与交互组件

`cardIndexPath` 指向角色卡的 `tavern_sync` 源索引。开场来自索引的 `第一条消息` 或 `first_messages` 列表，按实际顺序从 `0` 编号。列表项填写 `内容` 或 `文件` 之一，英文索引用 `content` 或 `file`。`文件` 相对于索引所在目录。预览和构建支持索引中的 YAML 合并键 `<<`。剧情构建另需索引中唯一且已启用的 DVS 主脚本。对照[渡口源索引](../../../../examples/dvs-story/index.yaml)，将脚本库与世界书条目列表直接写在索引里，方便构建器追加生成项。[生成文件与整卡打包](剧情编辑器作者手册.md#构建和调试)

原卡在 `sources.docs` 中逐项写入创作资料，例如 `[{ path: ../doc/人物.md, name: 人物设定.md }]`。来源相对工程目录，跨盘可用绝对路径。打包文件名不含目录且不能重名。开发包只在 `docs/` 交付所选文件，省略来源路径。

原卡用 `sources` 在工程内外选择函数目录和交互组件。两类路径都相对于工程根目录，使用 `/` 分隔。省略 `functions` 时查找根目录下的 `functions/`，显式填写列表时按列表读取。组件 `key` 和文件路径各自唯一。

```yaml
sources:
  functions: [./functions, ../共用/剧情函数]
  components:
    - ./组件/商店.json
    - ../共用/面试.json
```

保存只更新引用，组件 JSON 和两个入口模块由作者维护。开发包把组件的公开声明写到 `metadata/components/`，例如 `interactionComponents: [metadata/components/interview.json]`。工程也可引用已有的 `components/<组件名>.json` 纯声明。原卡作者在 `metadata/` 查阅自动生成的函数、表、组件、对话和历法声明，原始资源请放在其他目录。

组件 JSON 必填非空字符串 `key`、`name` 和 `trigger: story`。原卡的 `sources.components` 声明必填玩家入口 `entry`，可另填参数编辑入口 `editorEntry`。两个入口都相对于 JSON 文件，指向 `.js` 或 `.mjs`。纯声明不含这两个字段。可选字段为 `paramsSchema`（JSON Schema 对象）、`insist`（非空文本）和 `narrativeEntriesSkip`（非空条目名组成的列表）。已有声明里的非空 `buttonText` 可随工程读写，构建时省略。两个入口的导出、参数声明、示例和组件注册见[在剧情编辑器使用组件](../接口/DVS生成拦截接口.md#在剧情编辑器使用组件)。

编剧按 `paramsSchema` 的 `properties` 和数组 `items` 逐层取值。`x-story` 标明字段用途，schema 里的类型和范围约束最终交给组件的值。没有标注的旧声明仍按原规则展开顶层固定文本。可用 `"x-when": { "source": ["line"] }` 表示同级 `source` 为 `line` 时才处理该项，未启用的文稿留在工程中。

在文本字段上加 `"x-requiredText": true`，工程检查和构建会要求作者为生效字段填写非空原文。必填键仍由 `required` 声明。这样可以要求作者写入 `[[P:追加条件]]`，同时允许该段落在本次入场时展开为空。

| `x-story` | 工程里填写什么 |
| --- | --- |
| `plain` | 普通文字，原样传递 |
| `entry` | 入场展开段落和 JS 宏的文本 |
| `turn` | 入场确定引用的段落，组件通过 `expandTurn` 展开本轮 JS 宏 |
| `value` | 列表或对象内的固定值可以简写。例如 `maxRounds: 4` 与 `maxRounds: { mode: fixed, value: 4 }` 等效。JS 表达式仍写 `{ mode: js, value: 表达式 }`。顶层参数不能简写。 |
| `line` | 角色线 ID。组件收到 `{ name, profile }`，分别是人物称呼和当前生效的人设 |
| `lines` | 背景线。固定值填写剧情线或角色线 ID 数组。组件收到 `{ name, kind, content }` 列表，分别为线名、`story` 或 `character`、按原线作用域展开的剧情设定或人设。展开为空的略过 |
| `events` | 背景事件。固定值填写事件节点 ID 数组，可跨线。组件按选择顺序收到本分支已有的事件事实，未发生的略过 |

例如给复试组件声明 `"backgroundEvents": { "type": "array", "x-story": "events", "items": { "type": "object" } }`，在节点参数写 `backgroundEvents: { mode: fixed, value: [初试节点的ID] }`。改名时沿用原编号。来源必须参与打包，不能重复选择或引用本场自身。

`lines` 和 `events` 独立选用。引用线资料不会自动选择该线的事件，选事件也不会带上线资料。`line` 单独用于选择对话人物所引用的角色线。

背景事件的每项包含 `name`（线名/事件名）和 `status`（进行中或已完结）。入场时读取本楼起点的[事件记录](剧情编辑器作者手册.md#填写事件属性)，按工程历法和各时点生效的纪年生成文字。进行中提供 `start`、`progress` 和 `record`。已完结提供 `start`、`end`、`outcome` 和 `record`，进展与结束时点不同才附 `progress`。空项省略。组件收到的是当时已登记的事实，不含节点编号、时点数值或事件模板。

### 内置剧情对话

节点的 `interaction.key` 用保留标识 `builtin:dialogue`。工程的 `interactionComponents` 无须登记它。自定义组件的 `dialogue` 是另一项标识。下表列出 `interaction.params` 中各项的**值**。顶层参数按[事件节点](#事件节点-event)的写法包在 `{ mode: fixed, value: … }` 或 `{ mode: js, value: … }` 中。只有内置剧情对话的 `place`、`theme` 还可用 `{ mode: llm, value: <提示词字符串> }`。

例如给「渡口问询」事件添加以下 `interaction`。船家会问起渡客的特征，确认访客的来意后才说出去向。

```yaml
interaction:
  key: builtin:dialogue
  params:
    view: { mode: fixed, value: simple }
    theme: { mode: fixed, value: light }
    scene: { mode: fixed, value: 访客想打听昨夜带蓝布包裹的渡客在哪里下船。 }
    player: { mode: fixed, value: 访客 }
    prefaceMode: { mode: fixed, value: none }
    participants:
      mode: fixed
      value:
        - { source: local, name: 船家, profile: 昨晚亲眼看见那人在石桥埠下船。担心有人寻仇。 }
    defaults:
      mode: fixed
      value: { allowTerminate: false, maxRounds: 4 }
    topics:
      mode: fixed
      value:
        - title: 渡客去向
          mode: preset
          requirement: 问清渡客特征和找人的缘由。
          followUp: 辨清特征且来意无害才说出下船地点。
          terminate: inherit
    opening: { mode: fixed, value: 船家问访客要找什么样的人。 }
    closing: { mode: fixed, value: 船家招呼下批乘客。 }
    disclosure: { mode: fixed, value: 只公开船家当面说出的内容。 }
```

| 参数 | 用途 |
| --- | --- |
| `view`、`theme` | 必填。简单界面用 `simple`，主题用 `light`、`dark`、`paper` 或工程附加的主题名。自定义界面用登记名，主题用该界面的主题名或 `default`（仅基础样式）。 |
| `title`、`place`、`player`、`scene` | 场名、地点、玩家人物和场景目的。前三项留空时取事件名、入场地点和玩家名。`scene` 必填。 |
| `backgroundLines`、`backgroundEvents` | 可选。分别为线和事件的 ID 数组，只用固定值。 |
| `prefaceMode`、`preface`、`summary` | 前情模式必填。`none` 关闭，`author` 读作者前情 `preface`，`model` 读总结要求 `summary`。 |
| `participants` | 至少一人。`source: local` 必填 `name` 和 `profile`。`source: line` 必填角色线 ID `line`，可补写称呼和本场人设。 |
| `defaults` | 必填对象。`allowTerminate` 为布尔值，允许对方提前结束整场时填写 `termination`。可选 `remindAfter`、`reminder`、`maxRounds` 分别为提醒回合、提醒文本、往返上限。 |
| `topics` | 至少一题。每题填 `title`、`mode`（预设 `preset` 或动态 `dynamic`）、`requirement` 和 `terminate`。可另填 `followUp` 说明追问与转题，以及本题的提醒和上限。提前终止选继承 `inherit`、禁止 `forbid`、追加 `append` 或覆盖 `override`。后两种须写 `termination`。 |
| `style` | 选用本场文风时填非空文稿。省略时，构建器将工程文风或编剧默认文风写入运行参数。 |
| `opening`、`performance`、`closing`、`disclosure` | 开场要求、全场演绎、收场要求和结果公开范围。除 `performance` 外均须有对应键，可填空串。开场要求在入场时展开，其余是随轮文本。 |

切回继承时，编辑器把本场文风移到与 `params` 同级的 `interaction.styleDraft`，保留原参数的填法和值。这个字段只用于继承中的内置对话。切回覆盖时恢复到 `params.style`。工程检查与运行只使用当前选用的文稿。

例如在 `interaction.params` 中让模型定位，再选择简单界面的主题：

```yaml
view: { mode: fixed, value: simple }
place: { mode: llm, value: '' }
theme: { mode: llm, value: '夜间用 dark，白天用 light。' }
```

地点提示词可留空，仍由模型生成地点。省略 `place` 或固定值留空时沿用入场前的世界地点。主题提示词必须写明选择依据。切换填法时，未选用的内容可分别存入 `fixed`、`js`、`llm`，构建时只交付选用的 `mode` 和 `value`。

`scene`、`preface`、`summary`、人物的 `profile` 和 `opening` 在入场时展开。`reminder`、`termination`、议题的 `requirement` 与 `followUp`、`performance`、`closing` 和 `disclosure` 可用[随轮宏](剧情编辑器作者手册.md#宏放在哪个框)。界面名、主题名、称呼、议题标题和文风按普通文字传递。详见[编写一场剧情对话](剧情编辑器作者手册.md#编写一场剧情对话)。

下面是 `project.yaml` 中的界面登记示例。三项都可省略。`style` 填写时须有正文，省略时采用编剧默认文风。`entry`、`css` 和选填的 `preview` 均相对**卡目录**，用正斜线分隔。

```yaml
dialogue:
  style: 人物按身份和所知开口，动作从简。
  themes:
    - { name: 靛蓝, css: 靛蓝.css }
  views:
    - name: 明末挽歌
      entry: gongbi/Dialogue.vue
      themes:
        - { name: 官府, css: gongbi/官府.css, preview: gongbi/官府.webp }
        - { name: 宫廷, css: gongbi/宫廷.css }
```

节点在 `interaction.params` 中写 `view: { mode: fixed, value: 明末挽歌 }` 和 `theme: { mode: fixed, value: 官府 }`。界面名在工程内唯一，主题名在所属界面内唯一。内置标识及对应显示名留给预置选项。使用 JS 表达式时，编剧在入场前检查求出的名称和归属。[Vue 接入与主题样式](剧情编辑器作者手册.md#换用自己的对话界面和主题)

## 线属性 `<线名>.yaml`

线的 `name` 和 `id` 放在 `story/index.yaml` 的 `lines` 中。线属性文件使用以下字段。

| 字段 | 磁盘格式 |
| --- | --- |
| `kind` | 必填。`story` 为剧情线，`character` 为角色线。 |
| `draft` | 可选布尔值。`true` 为草稿，`false` 或省略为正式线。构建只发布正式线。 |
| `background` | 可选字符串。剧情线写本线背景，角色线写本线人设。线已开始且未完结，或辅助开场、登场在正文前已满足进入条件时，即使本轮没有候选事件，展开后有内容的 `background` 也可供编剧按需选用。 |
| `paragraphs` | 可选的本线条件段落列表，格式同[条件段落](#条件段落)。 |
| `datasets` | 可选的 `{ id, name, query }` 列表。数据集 ID 和名称在本线内分别唯一。`世界信息` 是保留名。`query` 为表达式字符串，空串返回 `null`。可查已登记的表，如 `table('人物').get('阿青')`，也可用 `event('渡口/验票')` 或 `rs('其他数据集')`。复合键按 `tables[].keys` 的顺序传值。 |
| `character` | 角色线可选的角色名字符串。 |
| `primaryDataset` | 角色线必填，指向本线的 `datasets[].id`。剧情线省略此字段和 `character`。 |

线名和节点标题用作文件名。禁止路径分隔符、控制字符、Windows 保留文件名及文件名禁用符号，末尾不得为点或空格。文件名的重名检查忽略大小写。

同线所有节点共享标题空间，`本事件` 为保留标题。线目录及线属性文件不能互相重名。已有开局模板时，`openings` 保留给开局目录。

## 节点索引 `<线名>/nodes.yaml`

`nodes` 必填且可以是空列表。各项都必填 `id`、`kind`、`file`、`position`。`kind` 取 `event`、`judgment`、`trigger` 或 `note`。`file` 写为相对于线目录的 `节点/<标题>.yaml`，其中 `<标题>` 须与文件内容的 `title` 完全相同。`position` 为 `{ x, y }`，两项均为有限数值。

`referencePositions` 可选，按来源线 ID 记录外线引用卡的坐标，例如 `referencePositions: { dock-line: { x: 72, y: 350 } }`。编剧从跨线引用推导引用卡，作者只需为自定义位置保存这个映射。

### 事件节点 `event`

| 字段 | 磁盘格式 |
| --- | --- |
| `title` | 必填。事件标题，与节点文件名一致。 |
| `body` | 必填字符串，保存事件的内容模板。原文去掉首尾空白后为空、`paragraphs` 与 `arrangements` 都没有条目且省略 `interaction` 时，自动识别为[辅助事件](剧情编辑器作者手册.md#填写事件属性)。工程不保存 `isAuxiliary` 字段。 |
| `role` | 可选。省略为普通事件。`{ kind: opening }` 表示开场或登场。`{ kind: ending, when: any }` 表示任意完结时结束本线。结局也可用 `when: [放行]` 绑定一组本事件的完结值名称。 |
| `completionMode` | 必填，`single` 为单值，`multi` 为多值。 |
| `finish` | 必填字符串。单值判据成立后记录 `已完成`。运行时跳过空判据。编辑器只为叙事事件预填完结问句。辅助事件须明确填写判据，构建时会忽略保留的预填原句。单值交互事件确认后直接完成。多值模式可用 `''` 或保留原单值表达式。 |
| `outcomes` | 必填的 `{ name, check }` 列表。`name` 是本事件内唯一的非空文本，`已完成` 是保留结果名。`check` 是该完结值的条件字符串。普通叙事可以暂时没有结果。已确认的多值交互必须恰好命中一个结果。多项同时命中会报错。单值模式可写 `[]`，也可保留已有结果及配套连线以供切回。 |
| `interaction` | 可选的 `{ key, params }`。`key` 选择[内置剧情对话](#内置剧情对话)或工程登记的组件，`params` 是以组件参数名为键的对象。参数项为 `{ mode: fixed, value: <JSON 值> }` 或 `{ mode: js, value: <JS 表达式字符串> }`。内置剧情对话的地点和主题还可选 `llm`。固定值可用 `js` 保留备用表达式，JS 模式可用 `fixed` 保留备用固定值。例如 `{ mode: fixed, value: 5, js: "rs('规则').上限" }` 只采用 5。嵌套的 `x-story: value` 数值同样可保留备用稿，切回留空的固定值时用 `value: null` 配合 `js` 表示未填。备用稿仅保存在工程与调试图中，运行定义保留选用值，嵌套固定值采用简写。没有参数时填 `params: {}`。 |
| `paragraphs` | 可选的本事件条件段落列表。 |
| `arrangements` | 可选的剧情安排列表。每项必填 `id`、`title`、`type`、`condition`、`text`，`id` 在本事件内唯一。`type` 取 `禁令`、`覆盖`、`插入`、`明示`、`暗示`、`线索`。`condition` 和 `text` 为字符串，空条件直接成立。可加 `autoTitle: true` 让编辑器在改变类型时同步更新标题。 |
| `critical` | 仅叙事事件可设。省略表示普通事件，`{}` 表示立即推动。可填 `onDue: 插入`（默认）或 `onDue: 覆盖`。固定日期写 `date: { mode: fixed, value: "2030-04-15" }`，表达式写 `date: { mode: js, js: "event('定约').结束日期 + 10" }`。见[关键节点用法](剧情编辑器作者手册.md#历法函数与时间宏)。 |
| `arrangementMode` | 可选。`parallel`（默认）使用全部命中项，`priority` 从 `覆盖 ＞ 插入 ＞ 明示 ＞ 暗示 ＞ 线索` 取命中的最高一档。两种方式都保留命中的禁令，保留各项原顺序。 |

节点的位置和 ID 见 `nodes.yaml`，进入路径见 `links.yaml`。组件参数及模板宏的内容规则见[剧情编辑器作者手册](剧情编辑器作者手册.md)。

#### 条件段落

`paragraphs` 每项必填 `id`、`name`、`condition`、`text`。段落 ID 和名称在各自所属的线或事件内分别唯一，名称不得包含换行、`]]` 或以 `]` 结尾。`condition` 与 `text` 为字符串，空条件直接成立；用 `[[P:段落名]]` 引用当前所属对象内的段落。

### 判断节点 `judgment`

必填 `title`、`sourceMode`、`guard`。`sourceMode` 取 `any`（任一来源达成）或 `all`（全部来源达成）。`guard` 为额外条件的字符串，留空时只检查来源。每个判断必须由本线 `links.yaml` 中一条且仅一条路径的 `judgmentId` 引用。

### 触发器节点 `trigger`

每种都必填 `title`。按触发类型填写一组字段。

| 类型 | 附加字段 |
| --- | --- |
| 事件触发器 | `source` 是本线或他线的事件 ID。`transition` 取 `started`、`completed` 或 `outcome`。仅 `outcome` 模式必填同名字段 `outcome`，引用来源事件的完结值名称。 |
| 世界信息触发器 | `field` 取 `date`、`time`、`timeDate`、`place`。`watch` 写 `{ mode: any }` 或 `{ mode: js, js: <表达式字符串> }`。表达式用 `previous`、`current` 读取变化前后的值。`timeDate` 对应的值为 `[时刻, 日期]`，任一项变化即触发检查。 |
| 始终触发 | 写 `always: true`。每次检查该路径时命中。 |

事件与世界信息触发器只在对应变化出现的当轮命中。触发器作为本线路径来源时，路径的 `source` 填触发器自身 ID。

三类触发器均可设置 `branchMode`。省略或填 `parallel` 时并行。填 `priority` 时，本楼只放行首个进入条件成立的普通事件，直连或经判断连接到交互事件都会报错。`branchOrder` 是按优先级从高到低排列的目标事件 ID 数组。尚未列出的目标按本线事件顺序排在末尾，已断开的目标跳过。

### 备注节点 `note`

必填 `title` 和 `body`，`body` 为可空字符串。备注及其连线供编辑器显示，构建时省略。

## 连线 `<线名>/links.yaml`

`paths` 必填且可为空。每条路径要有 `id`、`target`、`inputs`；带判断时再填 `judgmentId`。

| 字段 | 磁盘格式 |
| --- | --- |
| `target` | 目标为本线事件 ID。直连填单个 ID；判断有多个下游时填非空的事件 ID 列表。判断的目标不能重复，也不能同时是该判断的来源。同一判断只有一个目标时，保存写成单个 ID。 |
| `inputs` | 由 `{ source, results }` 组成的列表。`source` 可为工程内的任一线的事件 ID，或本线的触发器 ID。`results` 必填，元素为来源事件的完结值名称，匹配其中任一结果即可。事件来源用 `[]` 表示接受任意完结值；触发器来源始终用 `[]`。空 `inputs` 可保存，运行时不会命中。 |
| `judgmentId` | 可选，指向本线的判断节点 ID。带判断路径再按该节点的 `sourceMode` 和 `guard` 检查来源；直连要求全部来源成立。带触发器的路径还要求本轮至少一个触发器命中。 |

`noteLinks` 可选，各项必填 `{ id, source, target }`，可加 `outcome` 来引用来源事件的完结值名称。两端须在本线，至少一端是备注，且两端不同。来源可为事件、触发器、判断或备注，目标可为事件、判断或备注。相同的来源、目标和完结值只能出现一次。同一备注和判断之间只能接在一个方向。

**单值与具名结果。** 单值结局用 `when: any`，连接单值事件的完成端口用 `results: []`。按具名结果结束本线、进入下游或用 `transition: outcome` 监听时，来源事件须处于多值模式。切回单值时，工程保留已有结果、判据与绑定。指定结果的路径、触发器和结局暂停生效，接受任意完结的路径仍然可用。

线、节点、路径、备注连线的 ID 共用一个工程级命名空间。它们均为非空字符串。改名时保留 ID；调整路径时用稳定 ID 更新引用。同一事件改名或移动后仍沿用已有进度。新事件请用新 ID，即使标题与已删除的事件相同。

**表达式引用。** 编辑器显示 `event('抵达渡口')` 或跨线的 `event('渡口/抵达渡口')`，保存时写成 `event('渡口/抵达渡口', 'arrive')` 这样的双参数形式。第二个参数决定引用目标。只改第一个参数不会更换目标。事件自己的字段还可用 `event('本事件')`，保存时绑定宿主事件 ID。数据集与共享判断要写明具体事件。

手写 YAML 可省略第二个参数，命令行构建会在内存中按当前名称补齐，源文件保持原样。换开发包或改名前，先用编辑器保存绑定。需要改指其他事件时，可删去该处第二个参数再改名称。调用参数须是静态字符串，不能拼接、展开或传入变量，也不能将 `event` 函数交给其他函数调用。

**改完结值名称。** 手改文件时要同步修改同一事件的 `results`、`outcome`、`role.when` 和 DLC 判据覆盖。发布后改名还会影响外部 DLC 和存档中的结果匹配。普通 JS 比较和叙事文字由作者自行核对。数据集引用 `rs('数据集名')` 和段落宏仍按名称查找。

## 开局 `openings/N.yaml`

编号来自 `project.yaml` 的 `openings` 和文件名。文件正文固定包含 `name`、`world`、`events`。

| 字段 | 磁盘格式 |
| --- | --- |
| `name` | 模板名称字符串。 |
| `world` | 必填字符串 `date`、`place`。`time` 为可选字符串，可省略或留空。年号纪年时填 `era`，自定义起算日可加 `eraStartDate`（公历 `YYYY-MM-DD`）；在位纪年时填 `rulerPolity`（纪年政权名称）。启用历法时，日期可按 `YYYY-MM-DD` 或相应纪年填写，时刻须能由所选历法解析。 |
| `events` | 开局事件条目列表，可为空。每项必填 `eventId`，每个事件在同一模板只记录一次。其他字段见下表。 |

| 事件字段 | 磁盘格式与作用 |
| --- | --- |
| `selected` | 可选，填写时只接受 `true`。标记作者直接选入的事件，其所选路径涉及的来源事件可由编剧追溯加入。要开局直接生效的独立事件必须写 `selected: true`。仅供所选路径追溯的前置事件可省略此项。未选中且没有被追溯到的条目不会写入开局。 |
| `status` | 可选，`inProgress` 为进行中，`completed` 为已完成。所选路径要求某来源已完成时，可推导该来源的状态；其他情况要补填状态才能构建。 |
| `start`、`progress`、`end` | 每项包含必填字符串 `date` 和可选字符串 `time`。构建时，参与开局的事件需要 `start`，已完成事件还需要 `end`。省略 `progress` 时，已完成事件用 `end`，进行中事件用 `start`。 |
| `outcome` | 可选，引用此事件的完结值名称。多值事件已完成时需选定结果；省略时若按路径约束只剩一个可用值，可自动确定。写成空串表示必须重选。单值事件自动记录 `已完成`。 |
| `record` | 可选字符串，开场已有的事件记录，默认空字符串。 |
| `pathId` | 可选，引用通向此事件的进入路径。仅有一条路径时默认采用，存在多条时须选择。 |
| `sourceId` | 可选，给「任一来源」且有多条来源的判断路径选择实际达成的来源。取所选路径的 `inputs[].source`。有触发器时须从触发器来源中选择。 |

保存允许留下待填的开局字段，构建时会检查实际开场的模板、事件与路径引用及来源要求。构建需要每个实际开场都有模板，模板名称、日期、地点均已填写，涉及的事件均来自正式线。启用历法时，省略时刻按当天 00:00 起算，同一事件的后续阶段沿用同日上一阶段的时刻。开局时刻留空时取开局当天最晚的事件时刻，没有则取 00:00。构建核对事件先后及是否晚于开场。关闭历法时，省略的时刻保存为空字符串。开场顺序有变化时，按新编号更新模板绑定。

## 读入与保存

| 操作 | 行为 |
| --- | --- |
| 加载 | 从 `project.yaml` 顺着索引读文件。工程索引缺失时打开空工程。已有索引时，UUID、引用文件和结构须有效。 |
| 写 YAML | 使用 YAML 1.2，拒绝重复键。固定结构拒绝未知字段。空文本用 `''`，空列表用 `[]`，可选字段可省略。可能被误读成数字等类型的字符串要加引号。 |
| 暂存／检查 | 「已暂存」写入工程目录的 `.dvs-story/working.sqlite`。「保存工程」写回文件并校验结构和数据集来源。编辑中的判据和模板可暂留待补；「工程检查」和构建还会检查表达式及引用。 |
| 写回格式 | 只重写解析值变化的文件。重写用两空格缩进，多行文本优先写为字面文本块，长单行不折行。别名展开，原注释和排版可能丢失。 |
| 改名／移除 | 保存保留稳定 ID，更新索引、文件名，清理本次移除的工程管理文件。角色卡索引和 `{ path }` 指向的组件资料单独维护。 |
| 写入顺序 | `project.yaml` 最后写入。中途失败时，编辑器尝试恢复本次已经处理的文件。 |
