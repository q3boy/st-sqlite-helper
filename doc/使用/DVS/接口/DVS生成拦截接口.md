# DVS 生成拦截接口

[普通输入示例](../场景/生成拦截.md) · [剧情节点](#在剧情编辑器使用组件) · [屏蔽条目](#正文条目屏蔽) · [读世界书](#读取世界书条目) · [组件请求](#组件请求与提示词)

玩家邀请新访客进入书店时，作者可以先显示资料编辑界面，让玩家确认访客后再生成正文。把[最小原生 DOM 组件](../../../../examples/dvs-pre-narrative-ui/README.md)加入已有注册脚本的 `preNarrativeUi` 数组，并设置 `dvs.exts.pre_narr_ui: true`。组件与作者脚本一起构建，不引用插件内部 Vue；样式由组件提供。剧情规划可以同时启用，也可以关闭。

```ts
await DVS.register({
  scriptId: getScriptId(),
  dvsTableOptions,
  narrativePrepare,
  beforeGen,
  preNarrativeUi: [{
    key: 'visitor',
    buttonText: '重新编辑访客',
    insist: '正文采用已确认的访客资料，不另行随机生成访客。',
    condition: '本轮邀请新访客进入书店，需要玩家确认其资料。',
    narrativeEntriesSkip: ['自动访客生成'],
    component: visitorComponent,
  }],
}, { signal: lifetime.signal });
```

`key` 在当前卡内唯一。直接项的 `trigger` 默认为 `direct`，模型根据自然语言 `condition` 判断是否打开。输入增强在同一次请求中完成已启用的判断和规划。DVS 忽略 `keys` 中未注册的直接组件。多个普通组件命中时按注册顺序选择首项。[编剧交互](#在剧情编辑器使用组件)先于普通拦截，命中时整楼跳过普通判断。缺少整个 `keys` 数组或所选直接组件缺少必要参数时仍需重试。

可选的 `buttonText` 为非空字符串，设置胶囊中重开该交互的按钮文字。省略时，待完成显示“继续交互”，已确认显示“重新调整”；设置后两种状态均显示该项文案。点击仍打开交互界面，确认保存后才生成或重新生成正文。

| 组件方法 | 作者负责的工作 |
| --- | --- |
| `mount(container, context)` | 在 DOM 容器内挂载交互界面，返回卸载函数 |
| `mountResult(container, result)` | 独立挂载已保存结果的只读展示，返回卸载函数 |
| `toPrompt(result)` | 将最终结果转为正文补充文本，可返回 Promise；不重新生成候选 |

注册项可通过 `paramsSchema` 声明需要输入增强模型在命中时返回的参数，并用 `validateParams` 检查业务取值。例如房车交互声明正整数人数，模型返回 `{"keys":["npc_generate"],"params":{"npc_generate":{"count":2}}}`。DVS 将选中项的参数随交互记录保存，通过 `context.params` 传给组件。组件重试或继续已有交互时沿用这份参数。

每次交互有自己的实例。完成、取消、原生停止、切聊天或注册失效时，DVS 移除容器并调用卸载函数。作者在卸载函数中移除监听、定时器和框架实例。弹层透明，内容、标题和取消按钮由作者组件提供，DVS 保留焦点、Esc 和关闭管理；宽屏容器放宽，窄屏保留屏幕边距。胶囊展示另建实例，收起、重绘或目标失效时卸载。

`context` 提供本轮 `userInput`、`plotPlan`（未启用时为 `null`）、可选的 `params` 和 `result`、`prompt`、`worldbook`、`requestModel`、`complete(result)`、`cancel()` 和 `signal`。「重新调整」提供该记录已确认的 `result` 副本。重做整组输入增强时，组件每次都从本轮的 `params` 开始。作者在玩家最终确认时以 JSON 值调用 `complete(result)`。DVS 保存并读回消息后才采用结果。组件内的模型请求和 `toPrompt` 均在整组输入增强重试之外。

拦截记录有三种。`{ key: null }` 表示没有选中交互，`{ key }` 表示已命中、正在等待玩家确认，`{ key, result }` 保存最终确认的资料。命中项声明了参数时，待确认和已确认记录都附带 `params`。首次命中时，DVS 先保存规划、筛选和待确认项，再打开界面，取消后可从用户楼继续。独立重做再次命中已确认的同一项时，DVS 在玩家确认后才替换原来的整组记录。

| 玩家使用的入口 | 执行什么 | 完成后的正文 |
| --- | --- | --- |
| 用户消息「输入增强」顶部的「重新生成」，或 `DVS.reInject()` | 重做这条消息适用的整组任务。命中拦截时等待玩家确认，保存结果后再等待 `toPrompt` 返回 | 不生成或改写正文。即使 `toPrompt` 报错，已保存的确认结果仍在 |
| 拦截项的「继续交互」／「重新调整」 | 只打开已选组件，沿用保存的参数。有已确认结果时从它开始编辑 | 保存确认结果并成功取得 `toPrompt` 的资料后，已有正文时重新生成，没有正文时生成回复。输入框草稿保留 |
| 酒馆的重新生成正文或新 swipe | 已有成果完整时复用，已确认的交互直接交给 `toPrompt`。仍待确认时先打开组件；成果缺项时按已启用功能重新判断 | 使用本次已确认的结果生成正文 |

前两个入口只操作最新一条未隐藏的用户消息，历史消息仅供查看。

## 在剧情编辑器使用组件

让玩家与一位或多位人物交谈时，在交互节点选「剧情对话」（`builtin:dialogue`）。在「参数编辑」里填写人物、议题、演绎与收场要求。想换界面时在「工程配置 → 剧情对话」选择 Vue 文件，给它添加 CSS 主题。编剧负责模型请求、判题、暂存和实录，界面只展示 `screen` 并调用 `screen.actions`。卡片无须另带模型请求模块或编辑表单。

例如「顺天府庭审」只需一个议题。府尹先问证人在哪里看见交货，听完货主陈述再追问签收细节。证人由玩家扮演。玩家在核对页改答第一句后，后续问答随新证词重演。确认后，正文从收场处接写，用户楼可回看已确认的实录。

同一楼有多个交互满足条件时，先按注册顺序选自定义剧情组件，再选内置对话。同类节点按剧情线和线内节点顺序选第一项。只有未选中剧情交互时才判断普通拦截。确认后本楼直接编排，其余场次留给下一次输入重新判断。

例如，一张卡有可以反复进入的商店，还有初试、复试两个面试节点。商店继续在主脚本的 `preNarrativeUi` 中按 `condition` 注册。两个面试节点共用一份元信息和一份组件实现。

组件开发者在工程内外提供 JSON 元信息，在工程的 [`sources.components`](../剧情/剧情工程YAML格式参考.md#角色卡索引与交互组件) 中登记相对路径，例如 `../interactions/interview.json`。

```json
{
  "key": "interview",
  "name": "面试",
  "trigger": "story",
  "entry": "./interview.js",
  "paramsSchema": {
    "type": "object",
    "properties": { "standard": { "type": "string", "title": "录用标准" } },
    "required": ["standard"]
  }
}
```

`entry` 相对于这份 JSON。入口模块默认导出实现 `mount`、`mountResult`、`toPrompt` 的组件对象，可以导入其他模块。用 `insist` 指定正文要求，用 `narrativeEntriesSkip` 指定本轮正文跳过的世界书条目。剧情交互的用户楼按钮随进度显示「继续交谈」「继续核对」或「回看实录」等文字。

**为作者提供专属表单。** 在同一份 JSON 中另填 `"editorEntry": "./editor.js"`。只有点「参数编辑」时，本机编辑器才加载这个模块及其依赖。玩家卡只打包玩家入口。开发包 ZIP 公开参数声明。原卡作者省略 `editorEntry` 时，右侧按 `paramsSchema` 生成通用表单。导入开发包后，可在只读属性中查看节点的参数。

编辑模块默认导出函数 `createEditor({ Vue, WritingField })`，返回一个 Vue 组件。使用宿主提供的 Vue。表单占用原线目录和画布区域，顶栏和右侧属性留给宿主。

| 接口 | 表单怎样使用 |
| --- | --- |
| 属性 `event`、`line`、`lines` | 从 `event.interaction.params` 读取原始参数，从当前线读取数据集，从工程各线选取角色线的 `id` |
| 属性 `edit(apply, field?)` | 用 `edit(params => { params.standard = { mode: 'fixed', value: text } }, 'standard')` 写入工作副本。同一字段连续输入可合并撤销，失焦时发出 `flush`。增删、排序等独立操作省略第二个参数 |
| 共用控件 | 用 `inject('storyWritingField')` 取得与工厂参数相同的文本控件，用 `inject('storyWorkspaceDialog')` 取得弹窗。文本控件传入 `line`、`lines`、`label`、`modelValue`、`templateKind: 'interaction'`。整值 JS 用 `language: 'js'`，文本用 `language: 'text'` 并传 `paragraphNames`，随轮文本再设 `turn: true`。接收 `update:modelValue`、`apply` 和 `flush` |
| 事件 `close`、`finish` | 点 × 发出 `close` 返回画布。需要查看完结判据时发出 `finish` 打开右侧「完结」 |
| 公开方法 `revealIssue(itemId)` | 点击检查结果时切换到出错字段。例如 `topics[2].maxRounds` 指第二题的最大回合，序号从 1 开始 |

工程检查、构建和运行都依据参数声明处理生效字段，表单只编辑参数原文。下面的步骤以通用表单为例。

1. 制卡作者在「工程配置 → 交互组件」选择这份元信息并应用。工程记录文件路径，面试会出现在节点的「交互」页。普通商店由主脚本维护。
2. 在初试和复试节点分别选择「面试」，为「录用标准」填入各自的固定值或本线 JS 表达式。固定文本可插入条件段落 `[[P:段落名]]`。进入哪个节点，组件就通过 `context.params` 取得该节点的值。
3. 保存工程并构建剧情。构建器把面试实现及其依赖放进「剧情数据」脚本，通过 `DVS_STORY.inject()` 交给内置编剧。没有启用普通拦截也可以面试。若同一输入既到面试节点又要求进商店，本楼只打开面试。

第一次预处理按入线和判断选出实际命中的节点。多个组件命中时按工程注册顺序取首项，同组件内按剧情线和节点顺序取首项。未选中项不会排队。作者应让进入条件表示现在就该操作，候场、赴约等前置情节用普通事件表示。

剧情入口的 `mount(container, context)` 返回卸载函数。组件在本楼正式编排前运行，使用下列字段。模型请求、世界书、历史和完整表宏的用法见[组件请求与提示词](#组件请求与提示词)。

| 字段或方法 | 使用方式 |
| --- | --- |
| `id`、`key`、`name`、`storyNodeId`、`event` | 本次交互编号、组件标识、名称、节点编号和「线名/事件名」。暂离后继续使用原编号 |
| `params`、`start`、`userInput` | 实际参数、本楼起点和玩家原输入。起点含 `round`、`date`、`time`、`location`。原输入预写的交互结果不能作为已发生的事实 |
| `personaName`、`reInject` | 当前玩家名。独立重做首次打开的场次带有 `reInject: true`，确认后只更新增强，保留正文 |
| `await expandTurn(text, { topic, topicCount, round, totalRound }, field?)` | 展开随轮文字中的 JS。题序从 1 开始，开场往返数为 0。可以读取 `params`。第三参填写文字所属的顶层参数名，例如 `topics`，覆盖该参数的 DLC 可以引用本包资料。省略时按参数中的原文查找。原卡与覆盖参数出现相同文字时，默认按原卡范围求值，传入参数名可区分来源 |
| `resolveTime(value, elapsedMinutes?)` | 按工程历法从完整日期时间串取得含 `day`、`minute` 的时点。将开场时点和总耗时传回，得到收场时点。需要开启历法 |
| `prompt`、`worldbook`、`requestModel(request)`、`signal` | 模型请求默认跟随前置处理配置，使用本场资料和取消信号。此时没有本楼正式规划 |
| `development` | 开发卡为 `true`。只读回看时通过 `mountResult` 第四个参数取得同一标志 |
| `await getModelConfigs()` | 返回 `configs`（各项只有 `id`、`name`）、可用时的实际前置配置 `preReq` 和本卡选中的 ID `selected`。未选表示跟随前置处理 |
| `await selectModelConfig(id?)` | 按当前玩家和卡记住选择。省略 ID 改为跟随。发起请求时把最新的 `selected` 作为 `configId` 传入 |
| `await openModelConfig(id?)` | 打开 DVS 模型配置，传入有效 ID 可直接展开对应配置。关闭后再读列表，保留原输入和进度 |
| `draft.read()`、`draft.write(data)`、`draft.clear()` | 按酒馆聊天 `integrity` 与本次交互编号存取本机 JSON 草稿，缺失时返回 `undefined`。可用 `progress` 提供公开进度，用 `stage: 'review'` 标记核对页。暂离调用 `cancel()` |
| `await questions(result?)` | 按节点完结判据收集待答题，返回 `{ id, question }[]`。已有点选结果时传入，需和本次回应一起判断时可省略 |
| `await judge(result, answers?)` | 把本场事实及按题号返回的布尔值代回判据，得到 `{ outcome, globalAnswers }`。单值直接采用「已完成」。多值要求恰好一项成立，答案缺失、零项或多项成立时保留进度供重试 |
| `await complete({ record, outcome, globalAnswers })` | 玩家确认时交付完整记录、完结值及实际答过的全局题原始布尔值。保存成功才关窗并清除本机暂存。保存失败留在核对页，以相同结果重试保存 |

玩家从用户楼或恢复提示继续时，DVS 用原交互编号和参数重新调用 `mount`。组件从 `draft.read()` 恢复进度。普通续谈在确认结果保存成功后才由 DVS 启动正文，调用 `cancel()` 暂离时保留进度。若 `reInject` 为真，确认后只更新输入增强。

例如商店按 `result.total <= 300` 和 `result.total > 300` 分流。这两条判据只读本次清单，组件直接计算后提交。

```js
const record = { items, total };
const judgment = await context.judge(record);
await context.complete({ record, ...judgment });
```

若面试的两个结果分别用 `llm("是否符合录用标准？")` 和它的取反，先用 `questions(record)` 取得一道题。把本次标准、问答和题目交给模型，返回如 `{ "Q1": false }`，再调用 `judge(record, answers)`。只有标为全局的问句会在后续预处理和编排中复用，保留取反前的答案。

`record` 可以包含 `place`、`startedAt`、`endedAt`。时点用 `{ date, time }`，采用本卡日期和时刻格式。缺省沿用本楼起点。确认后本楼立即沿结果出线，正文从收场处接写。`toPrompt(record)` 给出已发生的事实、公开范围及接续资料，`insist` 补充正文要求。重做输入增强、重新生成和新 swipe 复用同一份确认结果。变量更新成功后才在对应回复分支登记完结。

需要让后场读到本场经过时，可在 `record` 中提供文本 `summary`（关键经过）和 `conclusion`（公开决定及待办）。编剧按此顺序将非空文本分行写入「编剧事件」的「记录」，完结值 `outcome` 单独写入「完结状态」。完整实录仍保留在用户楼。后场将数组参数标为 `"x-story": "events"`，固定值填写事件节点编号列表。编剧按原顺序交付本分支已发生的事件。每项有 `name`（线名/事件名）和 `status`（进行中或已完结），按实际进度提供已转为文字的 `start`、`progress`、`end`，以及 `outcome` 和 `record`。

若需参考线资料，另将数组参数标为 `"x-story": "lines"`，固定值填写线编号列表。每项包含线名 `name`、类型 `kind`（`story` 或 `character`）及在原线作用域展开的 `content`。资料为空的线略过。选中线与选中事件互不影响。

剧情组件对象可以另提供下列成员。

| 成员 | 作用 |
| --- | --- |
| `sceneName(params, eventTitle)` | 返回这场交互的显示名称，用于用户楼入口和恢复提示。省略时采用组件名称 |
| `recordLabel` | 清除增强时提示保留的记录名称，默认「交互记录」 |
| `fullscreen: true` | 对话与回看用全屏容器，组件在 `mountResult(container, record, close, development)` 中提供返回按钮并调用 `close()`。默认仍由 DVS 提供回看底栏 |
| `historyPrompt(record, narrative)` | 同步返回附带本场事实的完整正文副本。用于对应回复的变量更新和以后读到这页正文的请求。只加入实际发生的言行和可公开的结论，保留正文与附文。不提供时正文副本沿用原文 |

`dvs-docs` 资料包附带两种可独立使用的剧情组件。将下面任一目录完整复制到自己的卡内，在「工程配置 → 交互组件」选择目录中的 JSON 并应用，节点即可选用该组件。保存工程并用 Bun 构建玩家卡后，该卡会一并带上组件实现。

| 复制目录后选择的元信息 | 节点传入的参数 | 玩家确认后的结果 |
| --- | --- | --- |
| [assets/story-interview/interview.json](../../../../skills/dvs-docs/assets/story-interview/interview.json) | `hiringStandard` 填写录用标准 | `result.turns` 保留面试官的原问题和应聘者的答复，供本楼对照标准判断。 |
| [assets/story-shopping/shopping.json](../../../../skills/dvs-docs/assets/story-shopping/shopping.json) | `products` 列出商品名 `name` 和整数单价 `price` | `result.items` 保留勾选商品、单价和数量，`result.total` 为成交总额。 |

## 正文条目屏蔽

注册项的可选 `narrativeEntriesSkip: readonly string[]` 指定玩家确认后，本轮正文额外排除的条目。填写去掉 DVS 标签并去除首尾空白后的名称，例如 `['自动访客生成']`；本次正文中的所有同名条目都会屏蔽，未匹配时不处理。DVS 标签仍决定原用途范围，原生激活和普通筛选保持原规则，名单只追加排除。普通模型筛选关闭时，生成拦截的名单仍生效。

DVS 确认交互结果已保存后，按最终记录的 key 读取当前注册项的屏蔽名单，只处理本轮正文副本。重新生成正文时，DVS 复用确认结果，重新应用当前名单。取消、未命中或拦截关闭时，不应用本项名单。保存失败时停止正文生成。世界书原文和条目的永久启用状态均保留。

名单只用于本次正文，不撤销输入增强已读取的资料，不改写普通筛选记录，也不控制后续变量请求。消息不另存屏蔽名单。需要额外正文资料时，作者可在 `toPrompt` 中读取世界书后返回。

## 读取世界书条目

组件通过 `context.worldbook.getEntries(names)` 主动读取本轮角色绑定的主世界书和附加世界书。填写去掉 DVS 标签并去除首尾空白后的条目名称，与 `narrativeEntriesSkip` 使用同一匹配规则：

```ts
const entries = await context.worldbook.getEntries(['访客生成规则', '访客资料格式']);
// 每项包含 book、uid、原始 name、原始 content、enabled 和 order。
const materials = entries.map(entry => entry.content).join('\n\n');
```

`names` 为字符串数组，各名称去除首尾空白后不能为空。返回全部精确同名条目，重复传入名称不会重复返回同一条目；没有匹配项时返回空数组，空名称数组不发起读取。结果保持主世界书、附加世界书及各书原有条目顺序，不按传入名称或 order 重新排序。返回条目是独立副本，修改它不写回世界书。

每次调用读取当前文件内容，不缓存为本轮快照；不读取全局、聊天或 Persona 世界书。禁用、未激活、被普通筛选或本轮正文屏蔽的条目仍可读取，DVS 用途标签不限制此主动取材。读取失败直接拒绝 Promise；交互结束或本轮目标失效后不再交付读取结果。

方法不展开酒馆宏、DVS 宏或 EJS，不移除 `DVS_FILTER`，也不执行筛选条件。作者按请求用途处理控制声明和正文专属指令；例如复用可筛选条目时，先移除 `[[DVS_FILTER:...]]` 声明，再在完整请求返回后的统一发送处调用 `context.prompt.expand()`。普通酒馆宏可通过酒馆助手 `substitudeMacros()` 处理。需要原生世界书其他能力时，作者仍可直接调用酒馆助手 API。

## 组件请求与提示词

**自定义组件请求模型时**，作者可以按下面的写法组装消息并展开宏。

```ts
// prompts 是作者自己定义的请求函数对象，action 是作者选择的属性名。
const request = await prompts[action](context, input);
const response = await context.requestModel({
  ...request,
  messages: request.messages.map(message => ({
    ...message,
    content: context.prompt.expand(message.content),
  })),
});
// response.content 为完整文本；response.finishReason 为结束原因或 null。
```

作者可用普通对象组织任意多组同步或异步请求函数；initial、regenerate 只是业务示例名称，DVS 不注册或调度这些函数。控件主动调用函数，等其返回完整的 `DvsPreNarrativeModelRequest` 后，在统一发送处对消息内容展开一次宏，再调用 `requestModel`。函数内部不提前展开，函数组装时新增的宏也会得到处理。完整代码见[通用示例](../../../../examples/dvs-pre-narrative-ui/interaction.js)。

普通拦截默认复用输入增强配置，剧情组件默认跟随前置处理。传入 `configId` 使用指定的已保存配置。指定配置已删除时提示重选，修改配置对下次请求生效。输出格式由本次参数决定，省略时为 `text`。`json_object` 请求 JSON。`json_schema` 必须同时传入 `schema`，其他格式不能传 schema。此覆盖不修改玩家设置，也不使用变量更新协议。

消息由作者组织。默认在前后附加输入增强的 head/tail。模型名含 gemini（不区分大小写）时使用 Gemini 资源并将 system 消息按顺序合并到首条，其余模型含 DeepSeek 使用通用资源。要保留组件提供的消息角色、内容和顺序，传 `raw: true`。本次请求跳过头尾和 system 合并，超时、取消与格式检查仍生效。两种方式都不会自动加入组合任务、历史、规划或用户输入。

```js
const { selected } = await context.getModelConfigs()
const reply = await context.requestModel({
  configId: selected, raw: true, messages, outputFormat: 'json_schema', schema
})
```

请求失败保留界面，由作者显示错误并让玩家决定是否重试。交互结束会取消未完成请求，不交付迟到结果。

**剧情组件可将回包校验关联到这次请求。** 调用 `context.requestModel(request, { stage, onRecord })`，用 `stage` 标明场次和步骤。取得响应后，校验通过调用 `response.finish()`，校验失败调用 `response.finish(error)` 并照常处理错误。每次请求只记录一次。传输失败由 DVS 直接记录，无需等组件解析。省略第二个参数时沿用原来的调用方式。

开发卡提供 `onRecord` 时，DVS 将本次脱敏副本直接交给组件，成功和失败都不占用插件错误列表。副本含 `time`、`stage`、`model`、`context`、`request`、`response`，失败另有 `reason`。正式卡不会调用这个回调，只有失败才进入[插件错误记录](../DVS作者使用手册.md#错误与保存)。内置剧情对话由编剧在「对话请求记录」中保留本页最近 30 次请求。

交互组件内用 `context.requestModel()`，它绑定正在进行的交互，能按本次请求选择输出格式。普通作者脚本如需独立发送自备的消息并取得完整文本，可使用 0.6.2 后新增的 [DVS.llm](DVS接口与进阶用法.md#独立调用模型)。

| 辅助方法 | 对应宏与范围 |
| --- | --- |
| `prompt.userInput()` | `[[DVS_USER_INPUT]]`，本轮固定用户输入 |
| `prompt.prevNarrative()` | `[[DVS_PREV_NARRATIVE]]`，本轮起点 AI 正文 |
| `prompt.historyNarrative(N)` | `[[DVS_HISTORY_NARRATIVE:N]]`，起点之前最近 N 条 AI 正文，按时间排列，0 返回空文本 |
| `prompt.historyNarrative(N, { preferMemory: true })` | 先选起点之前最近 N 条 AI 正文，再按楼取当前分支的详细摘要。缺少摘要时采用覆盖该楼的阶段总结，同一阶段只放一次。两者都没有或未启用记忆时保留该楼原文。按发生顺序返回，不附故事背景和实体记忆 |
| `prompt.plotPlan()` | `[[DVS_PLOT_PLAN]]`，本轮规划的 JSON 文本；关闭时为空文本 |
| `prompt.expand(text)` | 展开上表宏及完整表数据宏，返回实际文本 |

用户及正文材料已剥离 DVS 胶囊，经过适用的发送正则。`[[DVS_DATA]]`、`[[DVS_DATA_人物:yaml-trim]]` 等完整数据宏读取本轮 `narrativePrepare` 加工后的完整表，按指定的[数据宏格式](DVS接口与进阶用法.md#数据宏格式)输出。组件请求复用已准备的表，不支持四段筛选宏或 `DVS_FILTER`。

条件和请求由作者代码管理。作者可通过上述 `context.worldbook.getEntries()` 或酒馆助手接口取材；读取原文不代表已进行原生激活、筛选或模板处理，DVS 不隐式用世界书替换请求内容。

`toPrompt` 的文本进入当前用户消息发送副本的资料区，不改写用户原文。注册项可用非空字符串 `insist` 设置“执行要求”中的 `pre_narr_ui` 内容，填写时替换默认要求。未填写时沿用：已确认事项以交互结果为准，规划的对应内容随之调整，其余规划继续采用。首次确认和复用成果均读取当前注册项，不将 `insist` 保存到胶囊，也不改变 `toPrompt` 返回字符串的格式。
