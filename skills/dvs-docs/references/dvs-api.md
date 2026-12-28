# DVS 接口与进阶用法

本篇供已有 DVS 卡片的作者按需查询。第一次制卡先按[DVS 作者使用手册](dvs-author-guide.md)完成[青禾书店最小卡](../assets/dvs-minimal-card/README.md)，需要管理数据、调整提示词、增加业务计算或升级旧聊天时再读对应部分。

SQLite Helper 提供数据库和文件保存，DVS 管理每条 AI 回复对应的状态；业务字段、初值、规则及计算由作者决定。下面的代码片段各自说明一种接口用法，不是一张需要全部拼在一起的角色卡。

编辑器使用扩展包的 `types/dvs.d.ts` 及配套 `types/sqlite-helper.d.ts`，不要另外手写一份接口声明。声明与运行插件需配套更新。

| 要做什么 | 阅读位置 |
| --- | --- |
| 查询全部标签、数据宏、筛选宏和规划字段宏 | [标签与宏速查](#标签与宏速查) |
| 用玩家配置的模型处理脚本提供的文本 | [独立调用模型](#独立调用模型) |
| 将剧情日序和分钟显示为工程所用的日期、时刻 | [读取剧情历法](#读取剧情历法) |
| 查看当前开场白的剧情状态 | [打开剧情查看器](#打开剧情查看器) |
| 检查主世界书是否落后于角色卡 | [主世界书版本检查](#主世界书版本检查) |
| 注册、按键查询、读取历史回复 | [注册与查询](#注册与查询) |
| 区分普通表和内部表，查 SQL 标签、宏、state 与 EJS 写法 | [内部表](#内部表) |
| 随卡增加自己的处理、内部表、宏和胶囊 | [随卡注册作者扩展](author-extension-api.md) |
| 修改记录、一起提交多项修改 | [修改与逻辑事务](#修改与逻辑事务) |
| 隐藏或替换提示词中的字段 | [预处理表数据](#预处理表数据) |
| 使用正文宏、可选的 EJS 查询 | [正文数据注入](#正文数据注入) |
| <a id="生成拦截"></a>在正文生成前让玩家确认或调整资料 | [生成拦截接口](generation-interception-api.md) |
| <a id="正文筛选与剧情规划"></a><a id="输入增强接口"></a>筛选正文资料、规划剧情、单独重做输入增强 | [正文筛选与剧情规划](input-enhancement-api.md) · [配置接口](input-enhancement-api.md#输入增强接口) |
| 分开正文设定、变量规则和起点数据 | [选择世界书条目的用途](#选择世界书条目的用途) |
| 编写回调、理解模型补丁 | [数据准备和更新回调](#数据准备和更新回调)、[模型补丁格式](#模型补丁格式) |
| 用虚拟表记录事件，再由代码计算实际数据 | [虚拟表输入与写库前计算](#虚拟表输入与写库前计算) |
| 重新更新变量、观察进度和结果 | [主动更新最新回复的变量](#主动更新最新回复的变量) |
| 接入楼层状态栏、查看模型建议与实际数据 | [状态栏标签与刷新](#状态栏标签与刷新)、[查看变量模型原始建议](#查看变量模型原始建议) |
| 处理多个开场白或省略 INIT | [为角色卡准备 SQL](#为角色卡准备-sql) |
| 给旧聊天增加表或字段 | [角色卡升级](#角色卡升级) |
| 连接模型、保存密钥、设置格式和参数 | [配置变量模型](#配置变量模型) |
| 判断成功、失败和文件是否保存 | [错误与保存](#错误与保存)、[支持范围](#支持范围) |

## 按名称查找

以下方法除特别标明外都在 `DVS` 上。配置键写在相应的注册参数或脚本预设定变量中。各段示例独立使用。

| 名称 | 要查的规则 |
| --- | --- |
| `register`、`snapshotInterval`、`dvsTableOptions`、`uniqueKeys`、`useVersion` | [声明与默认值](#注册与查询) · [注销与 onRegistrationChange](#注册状态与脚本关闭) |
| `getState`、`table`、`internal`、`CHAR_KEY` | [选楼与查询](#查询表数据) · [内部表访问](#宏state-与-ejs-访问对照) |
| `transaction`、`onUpdate` | [修改与逻辑事务](#修改与逻辑事务) · [通知](#数据更新通知) |
| `DVS_DATA`、`DVS_FILTER`、`DVS_PLOT`、`DVS_EXT` | [内容宏](#提示词内容宏) · [条目名](#世界书名称标签) |
| `DDL`、`INIT`、`welcome_0`、`[[last_fid]]` | [开场白](#为角色卡准备-sql) · [新旧聊天迁移](#角色卡升级) · [扩展 migrations](author-extension-api.md) |
| `narrativePrepare`、`beforeGen`、`preUpdate`、`UpdateCommands` | [回调时机](#数据准备和更新回调) · [补丁](#模型补丁格式) |
| `regen`、`getUpdateStatus`、`onUpdateStatus` | [重做变量](#主动更新最新回复的变量) · [进度](#更新进度) · [失败结果](#更新结果与错误) |
| `getInject`、`setInject`、`reInject`、`preNarrativeUi` | [输入增强](input-enhancement-api.md#输入增强接口) · [生成拦截](generation-interception-api.md) |
| `extensions`、`requiredBuiltins`、`disabledBuiltins`、`getConfig`、`setConfig` | [扩展与配置](author-extension-api.md#配置与模板) |
| `env`、`replaceEnv`、`<DVSEnv/>` | [开局变量](#开局变量) |
| `getExtensionEntries`、`yaml` | [读取扩展条目](#读取扩展条目) |
| `llm`、`uuidV7`、`filterMemoryFloors`、`lorebookVersionCheck` | [独立模型](#独立调用模型) · [标识符](#生成-uuidv7) · [记忆](#筛选记忆摘要的楼号) · [世界书](#主世界书版本检查) |
| `getStoryCalendar`、`hasStoryViewer`、`openStoryViewer` | [历法](#读取剧情历法) · [剧情查看器](#打开剧情查看器) |

## 注册与查询

新卡在角色卡绑定的酒馆助手脚本中设置预设定变量 `{ "dvs": { "enabled": true } }`。关闭或缺省不会注册、初始化；字符串 `"true"` 和数字不是有效开关。改动后按助手原生方式重载脚本。旧 `dvs_enable` 等开关在读取时自动转换为新结构并移除旧字段，保留其他作者变量；已有 `dvs` 时以它为准，格式错误会报告，不退回旧字段。完整映射见[旧卡配置升级](migration-guide.md#默认配置与玩家配置)。

```js
const lifetime = new AbortController();
$(window).one('pagehide', () => lifetime.abort());
await waitGlobalInitialized('DVS');
const dispose = await DVS.register({
  scriptId: getScriptId(),
  dvsTableOptions: {
    角色: { keys: ['角色名'] },
    道具: { keys: ['持有人', '道具名'] },
  },
  narrativePrepare: ({ tables }) => tables,
  beforeGen: (_state, tables) => tables,
}, { signal: lifetime.signal });

const state = await DVS.getState();
const person = await state.table('角色').get('阿呆');
const items = await state.table('道具')
  .query('持有人 = ? OR 数量 > ?', '阿呆', 2)
  .orderBy('数量', 'desc', '道具名', 'asc').rows();
```

注册规则：

- 同一角色只使用一个 DVS 注册脚本。
- 同脚本重新注册会替换声明。旧 dispose 不会清掉新注册。
- `scriptId` 填当前脚本的 `getScriptId()`，DVS 据此读取该脚本的配置。
- 编剧卡的「剧情数据」脚本通过 `DVS_STORY` 注入工程 UUID、函数、剧情组件与对话界面。插件按 UUID 从绑定世界书读取主剧情和对应的调试图。原卡主脚本照常调用一次 `DVS.register()`，其中的普通拦截可继续按条件反复触发。旧卡脚本变量中的定义仍可使用。[编剧的固定状态](author-extension-api.md#配置与模板) · [在剧情编辑器使用组件](generation-interception-api.md#在剧情编辑器使用组件)

注册时可选填顶层参数 `snapshotInterval`，正整数，默认 50。它决定有版本表每隔多少个版本建立一次快照，含段首版本。新建 swipe（同一消息的另一条回复）会提前另起一段。聊天库建立分段配置后，修改注册值只影响新库。

`dvsTableOptions` 按实际表名声明每张表，`keys` 按顺序列出业务键。上例中用角色名查角色，用持有人和道具名共同查道具。每张表还可独立设置以下选项：

| 选项 | 默认行为 | 修改后的行为 |
| --- | --- | --- |
| `useVersion` | `true`，保留每条回复的历史状态 | 设为 `false`，只保留当前楼更新前后两份状态，内部槽位编号分别为 `0`、`128` |
| `internal` | `false`，普通表 | 设为 `true`，作为[内部表](#内部表)使用 |
| `variableSchemaFields` | 变量请求的 `table_schema` 列出全部业务字段 | 填字段名数组，只列出这些字段和业务键。变量数据行仍由 `beforeGen` 准备 |

例如好感度由脚本根据事件计算，角色表可以声明 `{ keys: ['姓名'], variableSchemaFields: ['状态', '当前动机'] }`，并在 `beforeGen` 中只返回姓名、状态和当前动机。即使角色表为空，模型也能看到这三列。这个选项只控制提示词，`preUpdate` 仍能读取完整起点并处理模型误写的列。

旧普通表 `uniqueKeys: { 角色: ['角色名'] }` 继续兼容，等价于新声明中省略两项布尔字段。同名表以 `dvsTableOptions` 的整项配置为准，未在新入口声明的旧表继续转换。内部表沿用下文的状态查询和[管理事务](#修改与逻辑事务)，建表与初值见[为角色卡准备 SQL](#为角色卡准备-sql)。

无版本表自动处理正常追加，以及当前槽位所属最新楼的重新生成、新 swipe 和变量重做。历史查询始终显示当前内容；删除楼层、切换历史 swipe 或创建聊天分支不会恢复当时的无版本数据，所需调整由卡片或扩展处理。`useVersion` 在声明和建表时确定，不能作为玩家运行时切换历史保存方式的开关。

`waitGlobalInitialized('DVS')` 只表示公共接口已发布，不表示当前角色已启用或完成注册。玩家的浏览器尚未完成 SQLite Helper 的「自动设置」时，接口不发布，这一等待不会结束；玩家完成设置、保存并刷新页面后才继续。关闭 DVS 时变量功能的公共方法报未启用，不初始化或删除数据；Helper 基础接口仍可独立使用。注册脚本及其所在文件夹也须保持开启。

注册中的真实表名、业务键和数据库列名须一致，真实表必须有单列主键 `rid`。业务表名不能使用 `_dvs_`、`__stsh_` 保留前缀；业务键不能使用 `rid` 或 `_dvs_` 前缀，不能为空或重复。声明业务键不等于创建全表 SQL `UNIQUE`。

### 注册状态与脚本关闭

注册第二参数与订阅签名如下：

```ts
register(options: DvsRegistration, lifetime?: { signal?: AbortSignal }): Promise<() => void>;
onRegistrationChange(callback: (ready: boolean) => void | Promise<void>): () => void;
```

为了在脚本关闭时注销 DVS，应像上例一样，在等待接口前创建 `AbortController`，并在 `pagehide` 时调用 `abort()`。也可以调用注册返回的 `dispose()` 主动注销；`signal` 是可选参数。

- 传入已经终止的 signal，不会开始注册或替换现有注册。
- 注册准备期间终止，本次注册立即失效；准备结束后 Promise 拒绝，不会重新激活。错误可能来自取消或目标失效，不保证名称为 `AbortError`。
- 注册完成后终止，相当于注销。旧 signal 和旧 `dispose()` 不影响后来注册。
- 注销不代表已经开始的 SQL 被取消，也不会回滚已经完成的初始化。

独立状态栏先等待公共接口、完成自身界面准备，再订阅注册状态，无须维护父页面就绪标记或自定义注册通知：

```js
await waitGlobalInitialized('DVS');
let stopData;
let stopProgress;
const stopRegistration = DVS.onRegistrationChange(ready => {
  stopData?.();
  stopProgress?.();
  stopData = stopProgress = undefined;
  if (!ready) {
    // 清空界面并禁用依赖 DVS 注册的操作。
    return;
  }
  // 读取当前数据和进度，并建立本次注册的更新订阅。
  stopData = DVS.onUpdate(() => { /* 重新读状态并刷新界面。 */ });
  stopProgress = DVS.onUpdateStatus(status => { /* 更新进度显示。 */ });
});
$(window).one('pagehide', () => {
  stopRegistration();
  stopData?.();
  stopProgress?.();
});
```

注册前即可订阅。`onRegistrationChange(callback)` 建立时直接调用一次 `callback`，传入本卡是否已完成注册。首次回调同步抛错会从订阅调用抛出，异步拒绝也须由回调自行处理。此后只通知就绪值变化，其他监听或注册不会因某个回调失败而中断。订阅跨重新注册有效，调用返回的取消函数或关闭运行时后停止。

注册准备中或失败为 `false`，完成为 `true`，替换开始或注销回到 `false`。有[开局变量](#开局变量)时，同一角色切换聊天先通知 `false`，在目标聊天准备完成后通知 `true`。未声明时沿用注册，页面不一定先收到 `false`；新聊天的数据能否读取，以该聊天的 `getState()` 结果为准。

`onUpdate` 和 `onUpdateStatus` 仍绑定建立时的注册，需要在新注册就绪后重新订阅；它们分别通知业务数据变化与变量处理进度，不能代替注册状态通知。

### 查询表数据

查询方法：

| 方法 | 行为 |
| --- | --- |
| `get(...keys)` | 按该表 keys 的完整顺序传参。没有匹配返回 null，多匹配报错 |
| `row()` | 返回首行或 null |
| `rows()` | 返回数组。无排序时不承诺业务顺序 |
| `query` | 使用 SQL 条件与参数绑定 |
| `orderBy` | 接受实际列及小写 asc／desc |

`query(condition, ...values)` 的条件不带 `WHERE`，动态值使用 `?` 和后续参数传入。DVS 根据该表版本模式限制有效集合。`table()`、`query()` 和 `orderBy()` 同步返回查询对象，`get()`、`row()`、`rows()` 异步取数据。不支持 `groupBy`。

读取哪个版本：

- 无参 `getState()` 取最近一条未隐藏 AI 回复的当前 swipe，跳过用户、系统和 narrator 消息。显式指定 `/hide` 隐藏的 AI 回复时，当前版本也会拒绝查询。
- 最新 AI 回复无 fid 时报未建立状态，不回退到更早回复。
- `DVS.getState({messageId:0,swipeId:0})` 选择开场白的第一个分支，不切换界面。有版本表沿该分支的关联读取，无版本表仍读当前 `128`。
- DVS 管理方法只允许最新 AI 回复的当前版本。

上述查询以普通表为例，内部表的选表写法见[内部表](#内部表)。无版本表在回合外和历史查询中均显示当前 `128`，不会因选中了历史 fid 而恢复旧值；`state.fid` 仍为真实楼层标识。

显式 `messageId` 须为非负整数，指向当前聊天实际存在的非系统 AI 回复；省略 `swipeId` 取该消息当前版本。用户、系统、narrator、越界版本或缺少 fid 都拒绝，不猜测替代目标。

`getState()` 会等待当前聊天的数据准备完成。取得的 state 固定到当时的角色、聊天及 fid；切聊天或切换 swipe 后重新 `getState()`，不要把旧对象当成新目标。表内容在调用查询方法时读取。

### 筛选记忆摘要的楼号

状态栏已读取逐楼摘要时，可同步筛选仍能显示的行。以下例子中的 `summaries` 是脚本从记忆表读到的摘要。

```js
const floors = new Set(DVS.filterMemoryFloors(summaries.map(row => row.楼号)));
const visibleSummaries = summaries.filter(row => floors.has(row.楼号));
```

`filterMemoryFloors(floors)` 需要当前角色已注册 DVS。它按输入顺序筛选，保留有效的隐藏历史正文和开场白。已删除的回复、用户消息，以及已确认沿用旧变量且未生成记忆的同号新回复会被排除。检查只读取当前聊天及选中分支的胶囊，记忆表由调用方读取。

## 内部表

内部表是由角色卡或扩展声明、供脚本管理的数据表。例如，角色的金钱需要变量模型更新，可以放在普通表；脚本维护的临时记录、扩展保存的日志，可以放在内部表。

在 `dvsTableOptions` 中设置 `internal: true`，该表就是内部表；省略或设为 `false` 则是普通表。内部表不会自动进入作者准备回调的默认表数据、变量模型的更新任务或普通数据宏。需要读取、展示或修改时，调用者显式选择它所属的角色卡或扩展。

`internal` 不决定是否保留历史。普通表和内部表都可使用 `useVersion: true` 保留楼层历史，或使用 `false` 只保存当前楼更新前后的状态，具体保存范围见[注册与查询](#注册与查询)。内部表也不是访问权限隔离：角色卡脚本可以访问扩展内部表，扩展也可以访问角色卡内部表。

### 声明、DDL 与初始化

这三项分别解决不同的问题：

| 项目 | 作者要提供什么 | 作用 |
| --- | --- | --- |
| 表声明 `dvsTableOptions` | 表名、业务键 `keys`、是否内部表及是否保留历史 | 告诉 DVS 怎样查询和管理这张表；声明本身不会建表 |
| DDL 世界书条目 | `CREATE TABLE`、`ALTER TABLE` 等建表或升级 SQL | 在每个聊天中按版本执行，建立或升级数据库结构 |
| 初始化（INIT）世界书条目 | 向表中插入开场白初始数据的 SQL | 首次初始化对应开场白时执行；已有聊天升级不会重跑 INIT |

下面以角色卡普通表「角色」、角色卡内部表「临时记录」和 `journal` 扩展内部表「日志条目」为例。表声明中的键值都是 `dvsTableOptions` 的一项；扩展声明写在扩展定义中。

| 项目 | 普通表「角色」 | 角色卡内部表「临时记录」 | 扩展内部表「日志条目」 |
| --- | --- | --- | --- |
| 声明位置 | 角色卡的 `DVS.register(...)` | 角色卡的 `DVS.register(...)` | `key: 'journal'` 的扩展定义 |
| 表声明 | `角色: { keys: ['角色名'] }` | `临时记录: { keys: ['编号'], internal: true }` | `日志条目: { keys: ['编号'], internal: true }` |
| DDL 条目名称 | `[DVS:DDL]v1.0.0` | `[DVS:DDL]v1.0.0` | `[DVS:DDL:journal]v1.0.0` |
| INIT 条目名称 | `[DVS:初始化]welcome_0` | `[DVS:初始化]welcome_0` | `[DVS:初始化:journal]welcome_0` |

角色卡普通表和内部表的 SQL 可以写在同一个角色卡 DDL 或 INIT 条目中。表中列的是世界书写法。扩展也可以自带 `migrations`，例如日志扩展已提供 `1.0.0` 时，省略表中的同版本 DDL，只按需写初始化。扩展写入世界书的 SQL 标签始终带自己的 key，包括普通表。表名在角色卡与所有扩展之间不能重复。

SQL 标签按谁声明这张表来填写。访问角色卡内部表时使用的 `_char` 不写进 SQL 标签，不能写成 `[DVS:DDL:_char]` 或 `[DVS:初始化:_char]`。角色卡与每个扩展分别记录 DDL 版本；建表和初值的完整 SQL 见[为角色卡准备 SQL](#为角色卡准备-sql)与[作者扩展示例](author-extension-api.md)。

### 宏、state 与 EJS 访问对照

`DVS.CHAR_KEY` 的值是字符串 `_char`，用来选择角色卡内部表。扩展内部表则使用扩展自己的 key，下面继续以 `journal` 为例。

| 访问方式 | 普通表「角色」 | 角色卡内部表「临时记录」 | 扩展内部表「日志条目」 |
| --- | --- | --- | --- |
| 数据宏，默认 Markdown | `[[DVS_DATA_角色]]` | `[[DVS_DATA_临时记录:_char]]` | `[[DVS_DATA_日志条目:journal]]` |
| 数据宏，YAML | `[[DVS_DATA_角色:yaml]]` | `[[DVS_DATA_临时记录:_char:yaml]]` | `[[DVS_DATA_日志条目:journal:yaml]]` |
| 脚本选表 | `state.table('角色')` | `state.internal(DVS.CHAR_KEY).table('临时记录')` | `state.internal('journal').table('日志条目')` |
| EJS 选表 | `dvs_state.table('角色')` | `dvs_state.internal(DVS.CHAR_KEY).table('临时记录')` | `dvs_state.internal('journal').table('日志条目')` |

不带归属 key 的宏，以及根 `state.table(...)`、`dvs_state.table(...)`，都只访问普通表。它们不会根据表名查找内部表，也不会因为代码写在角色卡脚本中就默认选择 `_char`。扩展声明的普通表也从这些普通入口访问。总表宏 `[[DVS_DATA]]` 只包含普通准备表。

宏输出本次准备好的表数据。`state` 和 `dvs_state` 查询对应状态的数据库数据，两者可能因提示词加工而不同。内部表宏必须指定表名和归属 key，可在末尾添加[输出格式](#数据宏格式)。例如 `[[DVS_DATA_日志条目:journal:yaml-trim]]` 输出日志条目表的精简 YAML。内部表宏不能追加选择组和条件。

脚本先取得 `const state = await DVS.getState()`，选表后使用相同的 `get`、`rows` 等查询方法。例如：

```js
const state = await DVS.getState();
const person = await state.table('角色').get('阿呆');
const note = await state.internal(DVS.CHAR_KEY).table('临时记录').get('welcome');
const log = await state.internal('journal').table('日志条目').get('welcome');
```

EJS 中查询也需要 `await`。以下示例要求三张表已按上面的业务键声明，其中两张记录表的「编号」使用字符串：

```ejs
<% const person = await dvs_state.table('角色').get('阿呆'); %>
<% const note = await dvs_state.internal(DVS.CHAR_KEY).table('临时记录').get('welcome'); %>
<% const log = await dvs_state.internal('journal').table('日志条目').get('welcome'); %>
```

EJS 的 `dvs_state` 只读，不提供写入方法。脚本通过 `DVS.getState()` 取得的内部表可以使用与普通表相同的管理方法，但仍只允许修改最新 AI 回复的当前版本。在根事务中，普通表用 `tx.table(...)`，内部表用 `tx.internal(key).table(...)`，具体提交和回滚规则见[修改与逻辑事务](#修改与逻辑事务)。回调中的 state 是否可写，取决于[回调阶段](#数据准备和更新回调)。

## 修改与逻辑事务

```js
const state = await DVS.getState();
await state.transaction(async tx => {
  const person = await tx.table('角色').get('阿呆');
  if (!person) throw new Error('角色不存在');
  person.金钱 -= 10;
  await person.update();
  await tx.table('道具').insert({ 持有人: '阿呆', 道具名: '短刀' });
});
```

事务边界：

| 操作 | 结果 |
| --- | --- |
| 单独的 `insert`、`update`、`remove` | 各提交一次事务 |
| `state.transaction` | 按回调登记顺序共同提交或回滚 |
| `update` | 插入 UUIDv7 新行版本，并替换目标索引 |
| `remove` | 移除目标关联；有版本表的历史行按周期回收，无版本表立即回收两槽位均不引用的行 |

字段约束、默认值、生成列和业务键比较交给真实 SQLite。提交后对象使用数据库实际值。

普通表和内部表共用这些管理方法，内部表的选表方式见[访问对照](#宏state-与-ejs-访问对照)。无版本表的管理写入只修改 `128`，不推进槽位、不改变 `0`；新增、改行、索引与适用的孤儿回收共同提交或回滚。

行对象规则：

- 同一 state 查到同一行时，行对象共享待保存修改。赋值后必须 `update` 才入库。
- `insert` 返回显式输入字段，重新查询可读取默认列。
- 生成列可读，不能直接赋值。
- 字段与 `$字段` 等价。与方法同名的列要加前缀：例如列名 `update` 用 `$update`，原列 `$HP` 用 `$$HP`。
- rid 隐藏，`JSON.stringify` 导出原业务字段。
- JSON 写为 TEXT，读取不会自动解析。
- BLOB 与 `state.fid` 读取均为副本。状态对象不提供各表的 `rid` 集合；需要原始记录标识时使用 `state.chat.query()` 编写 SQL。

逻辑事务内的限制：

- `get`／`rows`／`orderBy` 看到已加载和已登记的数据。不支持 `query` 或嵌套事务。
- 临时 `get` 在 JS 中比较显式或已加载的值，不模拟 SQLite 默认值、列亲和或 collation。最终键冲突由提交时的真实 SQL 检查。
- 回调不构成 SQLite 快照。网络、界面或直接 Helper SQL 的副作用不在这批事务中。
- 回调结束后临时对象关闭。需要长期对象时，请从原 state 再查询。

### 数据更新通知

```js
const unsubscribe = DVS.onUpdate(async () => {
  const current = await DVS.getState();
  render(await current.table('角色').rows());
});
$(window).on('pagehide', unsubscribe);
```

以下情况会通知 `onUpdate` 监听：初始化关联成功、SDK 提交、目标切换和变量更新结束。

- 通知不能作为文件保存证据。
- 监听失败单独报告，不撤回成功写入。
- 不同 state、直接 SQL 与 Proxy 不自动同步。

### 直接执行 SQL

`state.char` 和 `state.chat` 分别提供角色库、聊天库的 Helper 代理，数据库目标固定为创建 state 时的目标。通过它们直接执行 SQL 时，业务数据和 DVS 索引都需要作者维护，不会自动套用上面的行对象和管理事务规则。

## 预处理表数据

`DVS.table(表名, 行列表?)` 同步处理内存数据。narrativePrepare、beforeGen 执行期间可省略行列表，直接使用本次回调的输入；也可显式传入指定数据。它自动保护注册的全部业务主键，仅转换副本，不修改输入或数据库；`state.table()` 仍用于数据库查询和管理。

| 方法 | 用途 |
| --- | --- |
| `excludeFields(names)` | 移除指定业务字段 |
| `excludeValues(values, scope?)` | 移除值严格匹配任一候选值的字段 |
| `replaceValues(from, to, scope?)` | 将严格匹配的字段值替换为副本 |
| `replaceText(from, to, scope?)` | 只替换字符串字段中的文字 |
| `rows()` | 返回当前处理结果的独立行列表副本 |

字段名可传字符串或字符串数组。`scope.fields` 指定只处理哪些字段，`scope.except` 排除字段，二者可组合；任何选择都不能改动注册业务键。

例如在注册的 narrativePrepare 中，隐藏角色的内部数值，并将物资未知信息显示为空白：

```js
narrativePrepare: ({ tables }) => ({
  ...tables,
  角色: DVS.table('角色')
    .excludeFields(['好感度', '相遇情境'])
    .excludeValues('未知')
    .rows(),
  道具: DVS.table('道具')
    .replaceValues('未知', '')
    .rows(),
})
```

上例要求对应角色字段存在于作者表中。姓名或持有人、道具名等注册业务主键即使值为“未知”，也会保留原值；其余字段是否隐藏由作者决定。

持久字段与正文显示字段可以分开。例如 `人物` 表只保存好感度，正文临时增加“关系描述”；这不是新增数据库列，不需要 DDL 迁移：

```js
narrativePrepare: ({ tables }) => ({
  ...tables,
  人物: tables.人物.map(({ 好感度, ...row }) => ({
    ...row,
    关系描述: 好感度 >= 60 ? '熟悉' : '初识',
  })),
}),
beforeGen: (_state, tables) => tables,
```

这里以 `姓名` 为业务键，阈值是示例作者的规则。变量模型仍收到数值起点，正文才收到派生描述。不要把派生列送回 `preUpdate` 的真实表，也不要在正文准备时写库。如果物品用 `['持有人', '物品名']` 定位，即使只显示部分字段，也必须保留两列原值；两个人持有同名物品是两行，查询、筛选和补丁都提供完整键。

默认数据可在回调内跨 await 使用，回调结束后释放。回调之外、更新订正／后处理或多个异步准备回调重叠时，请显式传入第二个参数；否则缺少或无法确定默认数据时会报错。其他脚本在准备回调执行期间调用辅助方法，也应显式指定数据来源。

```js
// 只处理说明、状态；也可用 except 排除指定字段，两者能组合使用。
DVS.table('道具', tables.道具)
  .replaceValues('未知', '', { fields: ['说明', '状态'] })
  .replaceText(/\r?\n/g, ' ', { except: '道具名' })
  .rows();
```

`excludeValues(['未知', '未填写'])` 可以移除多个候选值对应的字段。匹配按类型严格比较，不将 0、空字符串、NULL 或“未知原因”当作“未知”。`replaceText` 只处理字符串，字符串模式替换首处，正则模式按标记执行。辅助对象可用于不同准备回调；只调用它不产生保存或 onUpdate 通知。

## 标签与宏速查

先区分写在哪里：`[DVS:…]` 写在世界书条目名称中，决定条目的用途；`[[DVS_…]]` 写在内容中，用于输出数据或声明筛选、规划要求。例如名称 `[DVS:预处理,正文]人物状态` 的条目，可以在正文中写 `[[DVS_DATA_人物:yaml]]`。

### 世界书名称标签

普通用途可以组合。作者按以下方式组织名称。

- 多个范围用英文逗号 `,` 连接，例如 `[DVS:预处理,正文]`。
- 范围与用途用英文分号 `;` 分隔，例如 `[DVS:正文;可筛选]`；同时写多个范围时用 `[DVS:正文,后处理;可筛选]`。
- 只写用途时直接填写，例如 `[DVS:筛选规则]`。同时声明预处理和后处理两种用途时，用分号分开，例如 `[DVS:筛选规则;变量规则]`；同一用途组内的互斥要求仍须遵守。

`DVS` 和英文 `DDL`／`COT` 不区分大小写，中文词组按表中原文填写。

| 词组 | 作用与适用位置 | 最小名称示例 |
| --- | --- | --- |
| `扩展` | 独立标签，供脚本和内置任务[按名称读取](#读取扩展条目)，停用仍可读 | `[DVS:扩展]经营推演` |
| `预处理` | 为正文前的输入增强提供参考，不自动成为可删除候选 | `[DVS:预处理]本轮参考` |
| `正文` | 给酒馆正文生成使用 | `[DVS:正文]文风` |
| `后处理` | 给正文结束后的变量请求提供普通上下文 | `[DVS:后处理]背景` |
| `编剧` | 已激活的条目仅在编剧有题时供前置请求判题 | `[DVS:编剧]名册判读` |
| `非编剧` | 前置处理跳过该条目，其他阶段按原用途使用 | `[DVS:非编剧]对白文风` |
| `可筛选` | 允许世界书筛选决定是否保留，自带预处理范围；需要进入正文时加 `正文` | `[DVS:正文;可筛选]雨天设定` |
| `筛选规则` | 世界书与变量行筛选共用的规则，自带预处理范围 | `[DVS:筛选规则]保留原则` |
| `世界书筛选规则` | 只用于世界书条目筛选，自带预处理范围 | `[DVS:世界书筛选规则]设定选择` |
| `变量筛选规则` | 只用于变量表行筛选，自带预处理范围 | `[DVS:变量筛选规则]物品选择` |
| `剧情规划` | 剧情规划的总规则及字段要求，自带预处理范围 | `[DVS:剧情规划]本轮安排` |
| `变量规则` | 变量更新的业务规则，自带后处理范围 | `[DVS:变量规则]变化规则` |
| `变量数据` | 变量请求的本轮起点数据模板，自带后处理范围 | `[DVS:变量数据]当前数据` |
| `变量COT` | 变量更新的可选分析、检查要求，自带后处理范围 | `[DVS:变量COT]核对事项` |
| `DDL` | 创建或迁移数据库结构，不进入模型上下文；名称后接版本 | `[DVS:DDL]v1.0.0` |
| `初始化` | 开场白数据库初值，不进入模型上下文；名称后接开场白编号、编号列表或 `*` | `[DVS:初始化]welcome_0,1,2` |
| `版本` | 主世界书内容版本，不进入模型上下文；使用精确名称 | `[DVS:版本]` |

`DDL`、`初始化`、`版本` 单独使用，按表中的名称格式填写。`可筛选`、三种筛选规则与`剧情规划`属于同一用途组，一条条目不能并列选择其中不同用途；`变量规则`、`变量数据`、`变量COT` 也不能在同一条目并列。范围组合不等于用途可以任意组合。

无标签时的默认范围、启用和激活条件见[世界书用途规则](#选择世界书条目的用途)；SQL 名称与读取方式见[SQL 接入](#为角色卡准备-sql)，内容版本见[版本检查](#主世界书版本检查)。旧标签对照集中在[旧卡转换](migration-guide.md#按完整标签组合核对)。

### 提示词内容宏

内容宏区分大小写。宏名使用大写 `DVS_DATA`、`DVS_FILTER`、`DVS_PLOT`，格式名和配对词 `start`、`end` 使用小写。下表中的“表名、格式、key、条件、字段名”都是需要替换的参数，不要连这些占位文字一起照抄。

| 写法 | 用途与适用位置 | 最小例子 |
| --- | --- | --- |
| `[[DVS_DATA]]` | 在需要数据的提示词中输出全部准备表，默认 Markdown | `[[DVS_DATA]]` |
| `[[DVS_DATA:格式]]` | 指定全部准备表的输出格式 | `[[DVS_DATA:yaml]]` |
| `[[DVS_DATA_表名]]` | 输出指定准备表，默认 Markdown | `[[DVS_DATA_人物]]` |
| `[[DVS_DATA_表名:格式]]` | 指定单表输出格式 | `[[DVS_DATA_人物:yaml]]` |
| `[[DVS_DATA_表名:归属key]]`、`[[DVS_DATA_表名:归属key:格式]]` | 输出内部表，归属 key 与完整对照见[内部表](#内部表) | `[[DVS_DATA_日志条目:journal:yaml]]` |
| `[[DVS_DATA_表名:格式:key:条件]]` | 声明一个表行选择组，并在正文输出该组结果；启用筛选时须位于可参与预处理的条目中 | `[[DVS_DATA_物品:yaml:本轮物品:本轮需要使用的物品]]` |
| `[[DVS_FILTER:保留条件]]` | 写在可筛选世界书条目的内容开头，说明何时保留整个条目；开头允许空白 | `[[DVS_FILTER:本轮涉及雨天出行]]` |
| `[[DVS_PLOT:start:字段名]]` | 在剧情规划规则条目中开始一段字段要求；标记后写该字段的描述 | `[[DVS_PLOT:start:结束位置]]` |
| `[[DVS_PLOT:end]]` | 结束上面的字段要求，必须配对使用 | `[[DVS_PLOT:end]]` |

数据宏的来源与序列化规则见[正文数据注入](#正文数据注入)和[数据宏格式](#数据宏格式)。正文使用 `narrativePrepare` 准备的数据，变量请求使用 `beforeGen` 准备的数据，不把正文裁剪结果当成完整业务状态。

四段数据宏的 key 是选择组标识，不是业务行的键；key 和条件不能为空，不能省略 key 写成三段。相同表名与 key 的声明须使用相同条件。全量宏不会自动变成筛选结果；关闭或跳过筛选时的行为、完整业务键要求见[世界书与表格筛选](input-enhancement-api.md#世界书与表格筛选)。

世界书条件宏作用于整个条目，不用 start/end 包裹；条件可换行，但不能包含结束符 `]]`。规划字段宏则必须在同一条目内成对出现，不能嵌套，字段名和描述不能为空。例如：

```text
[[DVS_PLOT:start:结束位置]]
说明本轮结束时的位置和正在进行的动作，不把下一步计划写成已发生。
[[DVS_PLOT:end]]
```

规划基础字段、覆盖规则与完整示例见[规划字段与完整示例](input-enhancement-api.md#规划字段与完整示例)。SQL 中的 `[[last_fid]]` 是另一类迁移标记，使用位置见[角色卡升级](#角色卡升级)，不要混入提示词宏。

## 正文数据注入

在原生世界书中启用正文条目，例如：

```text
条目名称：[DVS:预处理,正文]角色状态
正文：请依据以下状态描写人物：
[[DVS_DATA_角色:yaml]]
```

条目的关键词、插入位置、角色和顺序继续由酒馆处理。`[DVS:预处理,正文]` 是用途标签，宏也可放在其他提示词文本中。总表用 `[[DVS_DATA]]`，分表用 `[[DVS_DATA_角色]]`，可显式指定下文的输出格式。重复标记分别替换，不递归执行替换结果中的新标记。未知表或格式报告错误并将该标记替换为空。准备失败时停止请求。

角色卡注册完成后，单人聊天的普通生成、重新生成最新回复和生成新 swipe 会先执行一次 `narrativePrepare`。有版本表在普通追加时取最近 AI 回复当前分支，真正替换末尾 AI 回复时取它前一 AI 回复；“最近”“前一”均跳过 `/hide` 隐藏回复。末尾是用户消息时仍按追加取值，只有开场白时不重跑 INIT。无版本表的新楼或尚未提交本楼读取 `128`，已提交本楼重新生成或新 swipe 读取保存的 `0`；正文宏、生成期 EJS 和后续变量计算采用相同起点。

例如上一条 AI 回复后的 hp 是 80，玩家继续输入后，下一次正文从 hp 为 80 的状态出发。准备回调可把提示词中的 hp 改成“受伤”：数据宏显示“受伤”，下文的 EJS 查询仍读数据库中的 80。准备回调返回值只影响本次提示词；回调通过 Helper SQL 明确执行的写入另按 Helper 契约处理，不因正文取消回滚。

回调返回普通“表名 → 行列表 → 业务字段”数据。支持有限数值、字符串、布尔、NULL 和普通 JSON 数组／对象。SQL TEXT 原样进入准备数据。BLOB 须由作者在回调中转为合适的可表达值。函数、访问器、undefined、NaN／Infinity、类实例和循环引用会使准备失败。

### 数据宏格式

总表、单表、四段筛选和内部表宏都接受小写格式名。

| 格式 | 输出 |
| --- | --- |
| `md` | Markdown 表格，转义特殊字符，空表输出 `[]`。省略格式时默认使用。 |
| `yaml` | YAML。总表输出表名到行列表的映射，分表输出行列表。 |
| `yaml-trim` | 精简 YAML。只省略每行值为 `null` 或空字符串的字段。 |

使用 `[[DVS_DATA_角色:yaml-trim]]` 时，`0`、`false`、仅含空格的字符串和字段内的数组与对象均保留。整行字段均被省略时，原位置输出 `{}`。该格式把行内字符串的 CRLF 和 CR 换行显示为 LF。普通多行文本用 YAML 的 `|-`、`|` 或 `|+` 块标量，保留段间空行与末尾换行数量。

格式只在宏展开时应用，不改写数据库、准备表和筛选结果。预处理中的普通表宏指向 `current_tables`，内部表宏在当前位置输出其内容。具体用法见[世界书与表格筛选](input-enhancement-api.md#世界书与表格筛选)。

### 使用 EJS 查询数据

EJS 是可选用法，需要另装并启用 [ST-Prompt-Template](https://github.com/zonde306/ST-Prompt-Template) 的相应正文处理。只使用宏的卡片不需要该插件。开启后，普通生效世界书可另写异步 EJS：

```ejs
<% const person = await dvs_state.table('角色').get('阿呆'); %>
当前金钱：<%= person?.金钱 %>
<% const rows = await dvs_state.table('道具').query('数量 > ?', 0).orderBy('数量', 'desc').rows(); %>
```

角色卡内部表和扩展内部表的 EJS 写法集中在[内部表访问对照](#宏state-与-ejs-访问对照)。

`table()`、`query()`、`orderBy()` 同步返回查询对象，`get()`、`row()`、`rows()` 异步读数据。`dvs_state` 只查询本次固定起点，不提供 char、chat、rid、transaction 或写入方法。返回业务字段的独立只读副本；BLOB 是独立字节副本，修改它不改数据库。与 SDK 方法同名的业务列在这里仍按原列名读取。正式正文及变量请求中的查询失败，即使被模板 catch，也会使最终请求停止；打开聊天的额外世界书处理保留真正错误，不承诺停止整个第三方模板流程。

正式正文请求使用本次固定起点。打开、刷新或切换单人聊天触发的世界书条件和预处理也可查询 `dvs_state`：DVS 先等作者脚本注册和现有初始化完成，再提供最近 AI 回复当前版本的数据，不额外执行作者准备回调。作者无需逐条判断 `dvs_state` 是否存在。已启用脚本 10 秒内仍未开始注册时会报告错误；请检查脚本错误并原生重载。初始化完成后的空表正常返回空数组或 `null`，随后访问不存在记录的字段仍可能产生模板错误。

历史显示、提示词模板的独立预加载、`/ejs` 和助手独立请求不能自动取得该对象。DVS 停用时不等待、不初始化、不注入，依赖 DVS 的模板仍由作者负责停用。模板关闭时宏仍可使用；EJS 条目须由作者启用相应模板处理。宏在最终模板之后替换，业务字符串中的 EJS 不再执行。数据不参与本轮世界书递归扫描，完整替换数据不计入替换前预算。

最终 EJS 接入针对 Chat Completion 的 messages 和 TextGen 的 prompt。安装提示词模板的最终文本处理只读取 prompt；NovelAI 使用 input 字段，DVS 可替换其宏，但不承诺该插件会处理 input 中的普通 EJS。

需要 EJS 时，建议在提示词模板中选择 iframe“环境隔离”。它与 Worker“后台编译”应二选一；DVS 在 Worker 模式下的最终正文注入尚未验证。

续写、冒充用户、群聊、工具递归和助手独立生成不在支持范围内。准备或查询失败会停止正文发送；停止不自动撤回原生已加入的用户消息或已删除的待替换回复。正文成功完成后自动更新变量；主动变量更新见下文。

## 选择世界书条目的用途

新卡使用 `[DVS:词组]`，逗号与分号按[速查中的名称写法](#世界书名称标签)分别使用；不要在同一条目混用新旧标签。旧标签的完整组合对照见[旧卡升级](migration-guide.md#按完整标签组合核对)。

完整词组、用途及名称示例见[世界书名称标签速查](#世界书名称标签)。下面说明实际读取条目时的规则。

未加 DVS 标签的普通条目默认供预处理、正文和后处理使用。显式写范围后只使用选定范围；例如 `[DVS:正文]` 不送入输入增强，因此不能在其中声明需要预处理收集的四段筛选宏。`[DVS:预处理,正文]` 可供两阶段参考，`[DVS:正文;可筛选]` 还允许世界书优化删除它。规则条目按用途读取，建议单独组织，不与普通设定混写。

编剧卡在整体规划前估算行动结束日期，有题时同时答题。用 `[DVS:编剧]` 让激活的条目只供答题，用 `[DVS:非编剧]` 让答题跳过它。同一条目名中两个词都存在时，两者抵消。例如 `[DVS:编剧,非编剧;可筛选]` 与 `[DVS:可筛选]` 用途相同；`[DVS:编剧][DVS:非编剧]` 与普通无标签条目用途相同。

普通设定仍须启用并满足酒馆的激活条件、预算和递归规则；正文保留原生插入位置，变量上下文按 order 排序合并到 `<world_context>`。原用途标签的专用提示词须启用，不靠关键词激活。停用后不参与请求和模板处理。[扩展条目](#读取扩展条目)、SQL 和版本条目停用后仍按各自用途读取。

DVS 标识和英文 DDL/COT 不区分大小写；中文词组使用速查表原文。普通用途标签可出现在条目名其他位置，元数据完整名称按上表书写。

### 开局变量

在编剧「工程配置 → 开局变量」中添加「主角姓氏」「主角名字」，默认值填「裴」「修远」，均允许玩家修改。应用、保存工程并重新构建角色卡。下面是一份带面板标签和姓名标记的开场白。在每份开场白中各放一个 `<DVSEnv/>`，可以分别指定提示和样式。

```text
<DVSEnv class="court-opening" notice="名帖上写的是「{裴修远}」，母亲称作{裴}氏。"/>
书吏看了看名帖，唤道：“{裴修远}，请入内。”
```

玩家填写「沈」「知行」并点「确认开局」后，各开场白都显示「沈知行」。留空使用默认值，未允许修改的项始终由作者提供。沿用默认值也要确认。确认前不能发送，确认后切换开场或重新打开聊天都沿用这组值。需要重新取名时另开聊天。没有声明变量的卡按原流程直接准备。

- `notice` 是可选的纯文字提示。输入时即时显示「沈知行」「沈氏」，清空输入框时预览默认值。切换开场会保留草稿并换用对应提示。正文在确认前仍用默认值预览。
- `class` 是面板根元素的附加类名。省略时使用 DVS 配置面板的配色。作者可在酒馆页面加载自己的 CSS，和角色卡的其他界面一起管理。面板在聊天正文里，写在独立状态栏 Shadow DOM 内的样式不会作用到它。
- 确认后，开场白顶部的只读摘要显示前两项和其余项数，点开可查看全部变量和值。提示、摘要及标签不会写入聊天正文或发送给模型。

以下示例只改变本卡开局面板中由变量展开的文字颜色。

```css
.court-opening .dvs-env-value { color: #ffcf80; }
```

| 位置 | CSS 类名 |
| --- | --- |
| 面板、标题 | `.dvs-env`、`.dvs-env-title` |
| 变量项、名称、输入框 | `.dvs-env-field`、`.dvs-env-label`、`.dvs-env-input` |
| 作者提示、变量值 | `.dvs-env-notice`、`.dvs-env-value` |
| 确认按钮、只读摘要 | `.dvs-env-confirm`、`.dvs-env-summary` |

花括号内按默认值替换一次。`{裴}氏` 变成「沈氏」，`裴氏`、未命中的 `{纪年}` 和酒馆宏 `{{user}}` 保留。标记内不要放空白、引号、冒号、逗号或其他花括号。普通表、记忆和编剧的初始化 SQL 在单引号内写标记，例如 `VALUES ('{裴修远}', '候选')`。剧情和 DLC 在加载时展开，扫描正文时跳过绿灯条目。直接读取的专用提示词在宏和数据注入前展开。玩家输入、历史记录和模型输出不会被批量替换。

本聊天注册就绪后，脚本可以直接取值或展开文本。下面的片段放在注册脚本的 `narrativePrepare` 中。

```js
const surname = DVS.env('主角姓氏'); // 沈
const title = DVS.replaceEnv('{裴}公子'); // 沈公子
```

`DVS.env(name)` 返回字符串。已确认的聊天缺某一项时采用该项默认值，未声明该名称或尚未确认时抛错。`DVS.replaceEnv(text)` 返回展开后的字符串，未声明任何变量时返回原文，有声明但尚未确认时抛错。`DVS.getExtensionEntries()` 仍返回作者原文。切换聊天后等 `onRegistrationChange` 报告就绪，再取得新聊天的值。

如果提示开局设定保存未确认，请重新打开聊天核对。若设定已经保存而数据准备失败，修正报错后重新加载会沿用已保存的值。

### 读取扩展条目

在角色的主世界书或附加世界书里新建停用条目 `[DVS:扩展]指南·书商`，内容写 `称呼: 掌柜`。角色脚本等待 DVS 就绪后即可读取，变量功能关闭或尚未注册时也可用。下面的片段放在注册脚本中，复用[注册时的生命周期](#注册状态与脚本关闭)。

```js
const lifetime = new AbortController();
window.addEventListener('pagehide', () => lifetime.abort(), { once: true });
await waitGlobalInitialized('DVS');
const entries = await DVS.getExtensionEntries('指南·', { format: 'yaml', signal: lifetime.signal });
const guide = entries.find(entry => entry.name === '指南·书商');
if (!guide) throw new Error('缺少书商指南');
console.log(guide.data.称呼); // 掌柜
```

`DVS.getExtensionEntries(prefix, options?)` 按去掉独立标签后的名称前缀匹配，空字符串取全部。`指南[DVS:扩展]·书商`、`指南·书商[DVS:扩展]` 也会命中。返回数组保留同名项，未命中时为空。需要精确名称时再比较 `name`，备份条目可以改名为 `[DVS:扩展]备份·指南·书商`。

- 每项包含世界书名 `book`、条目编号 `uid`、顺序 `order`、完整业务名 `name` 和解压后的文本 `content`。读取时不展开宏、不执行 EJS。
- `format` 省略或为 `text` 时直接取文本。指定 `yaml` 或 `json` 时，另有解析结果 `data`。任一命中项解压或解析失败，整个调用拒绝并指出世界书、条目和原因。
- 也可同步调用 `DVS.yaml.parse(text)` 和 `DVS.yaml.stringify(value, { lineWidth: 0 })`。省略第二个参数使用默认输出格式。
- 首次查询载入绑定世界书中的扩展资料，随后按需解压和解析。注册前读取可传入注册脚本的 `signal`，使脚本卸载时释放本次资料。同一注册切换聊天继续使用已加载的内容。修改条目或调整绑定后，保存并重新加载角色卡。

即使手动开启条目，DVS 也会在扫描前将其排除，不占用激活预算，不触发其他条目。自定义资料由脚本选用。编剧使用 `编剧·` 和 `编剧调试·`。内置任务还直接读取以下七种前缀，名称中的间隔号 `·` 不能省略。

| 停用的扩展条目示例 | 对应任务收到的内容 |
| --- | --- |
| `[DVS:扩展]剧情规划·书店` | 规划总规则及 `DVS_PLOT` 字段说明 |
| `[DVS:扩展]筛选规则·通用` | 世界书和表行筛选共用的规则 |
| `[DVS:扩展]世界书筛选规则·书目` | 只给世界书筛选的规则 |
| `[DVS:扩展]变量筛选规则·库存` | 只给正文前表行筛选的规则 |
| `[DVS:扩展]变量规则·更新规则` | 变量更新的业务规则 |
| `[DVS:扩展]变量数据·本轮起点` | 本轮展开的表数据，放在 `status_current_tables` |
| `[DVS:扩展]变量COT·库存核对` | 变量更新的检查要求，放在 `task_cot` |

例如，给青禾书店的变量数据条目写入 `[[DVS_DATA:yaml]]`。每次新请求依次处理酒馆宏、已开启的 EJS、DVS 扩展宏和数据宏，表行取本轮起点。条目本身不会开启任务。

旧卡可继续使用原标签。改用扩展写法时，把单用途条目原地改名并停用，保存后重新加载角色卡。保留 `[DVS:正文;变量规则]` 这样的组合条目，以免丢失正文用途。同一用途按顺序号升序排列，同号时先原标签，再扩展条目，各自按主书、附加书及书内读取顺序排列。同名同文也会发送两次。若想停用扩展规则，请改用 `[DVS:扩展]备份·变量规则·库存` 这类其他前缀。

### 变量提示词怎样取材

每次更新读取目标 AI 正文、最近的前置用户消息，并按模型配置补充较早的 AI 正文。

发送给变量模型的最新正文、历史 AI 正文和最近用户输入，会分别应用酒馆“发送给 AI”的正则，并遵守各条消息在完整原聊天中的深度设置；仅格式显示的规则不参与。过滤后的文本只用于本次请求，聊天原文不改写。

同一条回复在变量处理期间被插件或用户改写，DVS 仍按本轮读取的正文计算变量，不因改字取消或重新请求；写回胶囊时重新读取最新正文，保留改写内容。如果改写改变了剧情，本轮变量仍对应改写前已捕获的剧情。删除回复、再次重新生成将旧回复替换为新消息，或切换聊天、swipe 时，旧操作仍停止。保存与失败后的处理见[更新结果与错误](#更新结果与错误)。

每次新更新重新读取当前角色主世界书和附加世界书的普通条目，扩展条目沿用已加载的原文。普通设定调用酒馆原生扫描，截止目标 AI 回复并包含该正文；扫描深度、关键词、递归、概率、预算和冷却遵守酒馆规则，`DVS.regen()` 的扫描触发类型仍为 normal。全局、聊天和 Persona 的其他书不作为本次变量请求候选；历史正文数只控制给模型补充多少较早 AI 正文，不改变扫描深度。

RULES、DATA、VAR_COT 和普通设定各自按 `position.order` 升序合并，同值保持读取顺序。`order` 缺失或不是有限数值会停止并报告条目。普通设定合并到 `<world_context>`，不沿用正文插入位置；背景设定不能独立证明事件已经发生，也不能覆盖实际起点。一次更新的自动重试复用同一批选定条目，下一次 `regen()` 才重新读取和扫描。

条目按普通酒馆宏、EJS、DVS 扩展宏和数据宏的顺序准备；原生预处理已经展开的普通宏和 EJS 不再次执行。变量数据宏读取 `beforeGen` 返回集，可选 EJS 的 `dvs_state` 则查询固定起点数据库，两者不能混为同一数据来源。EJS 或只读查询失败，即使模板捕获了查询错误，也会停止本次准备，不发送变量请求或自动重试作者准备。

### 编写 RULES 与 DATA

变量提示词中的表结构说明由 DVS 按注册信息自动生成，只列表名、业务键和字段名，不列类型和默认值。字段名尽量自描述；单位、枚举和缩写的含义写在 `[DVS:变量规则]` 中。

`[DVS:变量规则]` 集中写框架无法知道的业务内容，用“发生什么 → 改哪个字段 → 改多少或怎样替换”的短句表达。例如“正文明确休息恢复体力 5 时，hp 加 5”，比“合理更新体力”更容易执行。

| 需要说明的内容 | 例子 |
| --- | --- |
| 字段含义、单位或枚举 | hp 代表体力；状态只用正文明确给出的文本 |
| 事件触发与更新方式 | 药水用完则移除；明确恢复 5 才加 5，不按常识推算 |
| 同名对象是原行修改还是替换 | 换成另一把同名旧刀：先 remove 再 add |
| 缺失字段与默认值 | 新刀不指定品质时省略品质字段，由数据库默认值填写，不带回旧品质 |
| 开场白初始化 | 空起点从最新开场白 add 建行，不对不存在的行 delta 或 replace |

JSON 格式、API 角色说明和业务键对象写法由 DVS 模板提供，规则中不必重复。可以给业务例子，但要标明是例子，不要整段复制正文或当前表。

`[DVS:变量数据]` 提供本轮起点，有版本表取目标回复之前的实际关联，无版本表按本楼是否已提交从 `0` 或 `128` 读取。完整保留所提供行的业务键和值，不要让模型从历史重新推算起点，也不要混入本回合更新后的数据。小型整齐的表适合用 Markdown 表格，逐行对象较多的表可以单独用 YAML；同一份数据中字段名、业务键值和数值类型保持一致，文本按所用格式正确转义。表很大或结构复杂时，可以比较同一份数据的两种写法，选更清楚、token 更少的一版。

### 提供本轮检查项

启用一个单独条目，例如标题 `[DVS:变量COT]本轮核对`，正文写“1. 时间线：核对本轮结束时间和活动时长。2. 物品：核对转交双方的数量变化。”业务规则仍放在 RULES，停用 COT 后也应完整。多个条目按 order 稳定合并，只发送正文，建议在正文中使用清楚且不同的项目标题。普通宏、EJS 和 DVS 数据宏沿用变量提示词的展开规则。

模型被要求在 tables.cot 的可选字符串中逐项报告检查结果，在 tables.data 中输出 Analysis 与 UpdateCommands；无检查内容时省略 cot。只有非空字符串 cot 保存为 analyses，不进入业务回调或 SQL；实际更新依据 UpdateCommands 和作者回调。检查文字不证明模型没有遗漏，效果需另行比较。

## 为角色卡准备 SQL

在角色卡绑定的主世界书或附加世界书中放置下列条目。推荐关闭 SQL 条目的启用开关，DVS 仍会读取它们，且不会让 SQL 进入模型提示词。每条内容可以包含多条 SQL，事务由 DVS 管理，不要自行写 BEGIN／COMMIT／ROLLBACK。

条目 `[DVS:DDL]v1.0.0`：

```sql
CREATE TABLE "角色" (
  rid BLOB PRIMARY KEY CHECK(typeof(rid)='blob' AND length(rid)=16),
  角色名 TEXT NOT NULL,
  金钱 INTEGER NOT NULL DEFAULT 50 CHECK(金钱>=0)
);
CREATE TABLE "道具" (
  rid BLOB PRIMARY KEY CHECK(typeof(rid)='blob' AND length(rid)=16),
  持有人 TEXT NOT NULL,
  道具名 TEXT NOT NULL,
  数量 INTEGER NOT NULL DEFAULT 1
);
```

条目 `[DVS:初始化]welcome_0`：

```sql
INSERT INTO "角色"(rid,角色名,金钱) VALUES(randomblob(16),'阿呆',50);
```

初值需要使用玩家名字时，在 INIT 的 SQL 字符串中写 `'{{user}}'`，例如：

```sql
INSERT INTO "道具"(rid,持有人,道具名,数量) VALUES(randomblob(16),'{{user}}','手机',1);
```

DVS 在初始化时通过酒馆宏接口取得当前用户／Persona 名称，转义名字中的单引号后写入数据库。只处理 INIT 中精确的 `{{user}}`，不展开整段 SQL 的其他宏；源条目保持原样。已有初始化状态不重跑。

需要为内部表或随卡扩展准备 SQL 时，条目命名见[声明、DDL 与初始化](#声明ddl-与初始化)，表名、字段和初值按角色卡或扩展的声明填写。

`rid` 是 DVS 使用的行版本标识，必须为 16 字节 BLOB。建表和初值注意：

- 表中保留 `rid` 单列主键，INIT 可用 `randomblob(16)` 生成，也可填写 UUIDv7 的 BLOB。
- 即使两个开场白的业务值相同，也应分别插入新的 `rid`。
- 角色名等业务键只要求在同一状态中唯一，不要在保存历史行的整张业务表上添加 `UNIQUE`。

`fid` 用于把行关联到楼层，初始化时由 DVS 建立。需要手工写迁移索引时，见[角色卡升级](#角色卡升级)中的两类示例。

开场白与 INIT 的对应：

| 开场白 | INIT 条目 |
| --- | --- |
| 默认开场白 | `welcome_0` |
| 额外开场白 | 依序 `welcome_1`、`welcome_2` |

- 当前只在聊天恰有一条消息、目标是消息 0 时识别开场，直接用当前 `swipeId` 匹配 INIT。若默认文本为空且酒馆移除了默认项，第一个额外开场可能取到 `welcome_0`。几种开场需要同一套初值时可用 `welcome_*`。
- INIT 名称支持单编号 `welcome_0`、英文逗号分隔的编号列表 `welcome_0,1,2`，以及单独使用的 `welcome_*`；旧标签 `[DVS_INIT]` 也支持这些写法。
- 每个命中的世界书条目执行一次，允许同名条目。按世界书 `order` 升序执行，相同值保持读取顺序。SQL 有依赖时，给需要先执行的条目填较小的 `order`。
- 通配和列表条目会为每个首次初始化的开场白各执行一次。作者负责让全部命中条目共同插入该开场白的完整初值，可用 `randomblob(16)` 为每次执行创建独立业务行。
- 允许没有对应 INIT，此时各注册表的开场白初值为空，不自动采用 DDL 写入的业务行。可通过 `DVS.regen()` 从开场白正文生成变量，重算起点见[主动更新最新回复的变量](#主动更新最新回复的变量)。

初始化时机：

- 打开新聊天立即初始化当前原生开场白。
- 切换到未初始化的开场白，先清空全部已引入无版本表及两槽位索引，再执行对应 INIT。有版本表建立新 fid 的索引，无版本表初值关联到 `128`，`0` 留空。
- 切回已有 fid 不重跑 INIT：有版本表读原数据，无版本表读当前 `128`。
- 已初始化的单开场白丢失状态关联时，DVS 会尝试恢复已有状态，不重跑 INIT。无法确定应恢复哪份数据时停止并提示核对，处理方式见[错误与保存](#错误与保存)。
- 手工重排或导入的开场白不能保证自动识别来源，不应依靠文本猜编号。

一次开场白初始化中的清空、全部命中 INIT 和索引建立共同提交或回滚；DDL 则按版本分别提交。迁移或 INIT 失败会停止并报告，不自动重试。数据库初值提交后，还需要保存聊天中的状态关联；关联失败时停止，按[错误与保存](#错误与保存)处理，不要自行重跑 INIT。

## 角色卡升级

本节处理业务表结构变化。只整理旧标签或脚本默认配置时，按[旧版 DVS 卡片升级](migration-guide.md)执行，不增加 DDL 迁移或重跑 INIT。

保留已有 DDL 条目，增加一个更高版本的条目，例如 `[DVS:DDL]v1.1.0`，在其中写本次结构和数据迁移 SQL。已有聊天不会重跑 INIT，因此旧数据需要怎样调整，也要写在这次迁移中。

- 每个聊天分别记录已完成的 DDL 版本，只执行比它更高的条目，按版本从低到高升级。
- 每个版本的 SQL 与成功版本号一起提交或回滚。
- 某版本失败时停止后续版本，保留之前已成功的版本。
- 不自动降级。

DVS 每次准备数据表时都会重新读取角色卡绑定的世界书。对同一目标的多个查询可能共用尚未完成的准备任务。若修改 DDL 时上一次查询仍在进行，可等它结束后再调用 `DVS.getState()` 核对新表结构。

版本格式：

- 必须是三段 SemVer `major.minor.patch`，支持预发布和构建元数据，例如 `1.10.0`、`2.0.0-alpha.2`。
- 不支持 `1.2`、前导零或版本范围。
- 构建元数据不影响优先级，两个同优先级条目会报歧义。

打开使用旧版完整楼层索引的聊天时，DVS 会先自动升级这个聊天库。升级保留各条回复和未选中的 swipe 对应的历史数据，不改消息中的 `fid`、业务行的 `rid` 或无版本表的两个槽位。只为转换楼层索引，无需给角色卡增加 DDL 版本。

升级期间请等弹窗提示完成再离开。DVS 会先核对历史数据并等待文件保存，成功提示可手动关闭，3 秒后自动关闭。如果升级失败，当前聊天会停止准备。请根据提示区分已回滚、未写入文件、文件保存结果不明和已保存但后续处理失败。结果不明时先重新打开聊天核对，避免手动重复执行迁移 SQL。

迁移中的新增或改名业务表、数据与索引关联，由作者 SQL 明确维护。DVS 保留 `_dvs_version`、`_dvs_ext_version`、`_dvs_pending_init`、`_dvs_gc_counter`、`_dvs_config`、`_dvs_versions`、`_dvs_range_<业务表名>`、`_dvs_index_<业务表名>`，不要把这些名称作为业务表。

有版本表的 `_dvs_index_新表` 是只读视图。按 `fid` 查询的 SQL 可继续使用，原先直接写该索引的升级 SQL 需要改写到区间表。新聊天会从头执行 DDL，请一并修改仍会创建旧索引的历史条目。若某条 DDL 建出了旧版物理索引，DVS 会回滚该条目及其版本号。修正同一条目后重新打开聊天即可重试，已经执行成功的版本不会重跑。

以下示例适用于库内间隔为 50 的聊天。自定义间隔时，视图中的两处 50 都要与该库的 `_dvs_config.snapshotInterval` 一致。

```sql
CREATE TABLE "新表" (
  rid BLOB PRIMARY KEY CHECK(typeof(rid)='blob' AND length(rid)=16),
  名称 TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS "_dvs_range_新表" (
  start INTEGER NOT NULL, end INTEGER NOT NULL CHECK (end > start),
  rid BLOB NOT NULL CHECK (typeof(rid) = 'blob' AND length(rid) = 16),
  PRIMARY KEY (start,rid)
) WITHOUT ROWID;
CREATE VIEW IF NOT EXISTS "_dvs_index_新表" AS
SELECT v.fid, r.rid FROM _dvs_versions AS v JOIN "_dvs_range_新表" AS r
  ON r.start BETWEEN (v.id / 50) * 50 AND v.id AND r.end > v.id;
INSERT INTO "新表"(rid,名称)
SELECT randomblob(16),'升级初值' WHERE [[last_fid]] IS NOT NULL;
INSERT INTO "_dvs_range_新表" (start,end,rid)
SELECT v.id, CASE WHEN v.id = c.lastId
  THEN (v.id / c.snapshotInterval + 1) * c.snapshotInterval ELSE v.id + 1 END, t.rid
FROM "新表" AS t CROSS JOIN _dvs_versions AS v CROSS JOIN _dvs_config AS c
WHERE v.fid = [[last_fid]];
```

当玩家回退到较早版本时，示例只给该版本加行。当前版本也是最后分配的版本时，区间延伸到段尾，后续正常追加会继承新行。新增有版本业务表时，需要同时在 dvsTableOptions 中增加 `新表: { keys: ['名称'] }`；旧普通表 uniqueKeys 仍可沿用 `新表: ['名称']`。

| 聊天情况 | `[[last_fid]]` | 结果 |
| --- | --- | --- |
| 已有聊天 | 固定 fid | 将新行关联到当前 fid |
| 全新聊天 | NULL | 只建表，不创建关联；由随后对应的 INIT 插入完整初值 |

作者应同步修改各开场白 INIT，包含新表的初始行。旧历史 fid 是否补齐，由作者迁移 SQL 决定。

已有聊天新增无版本表同样不重跑 INIT。初值由该次迁移 SQL 写入，并将相同 rid 分别关联到整数 `0`、`128`，不使用 `[[last_fid]]` 建立此类索引。重新打开聊天、仅升级 DDL 或恢复关联均不清空已有两槽位。

例如新增 `临时记录: { keys: ['编号'], useVersion: false }`，在本次 DDL 中建表并为已有聊天准备初值：

```sql
CREATE TABLE "临时记录" (
  rid BLOB PRIMARY KEY NOT NULL DEFAULT(randomblob(16)),
  编号 INTEGER NOT NULL,
  内容 TEXT NOT NULL
);
CREATE TABLE "_dvs_index_临时记录" (
  fid INTEGER NOT NULL CHECK(typeof(fid)='integer' AND fid IN (0,128)),
  rid BLOB NOT NULL CHECK(typeof(rid)='blob' AND length(rid)=16),
  PRIMARY KEY(fid,rid)
) WITHOUT ROWID;
INSERT INTO "临时记录" (编号,内容) VALUES (1,'等待整理');
INSERT INTO "_dvs_index_临时记录" (fid,rid) SELECT 0,rid FROM "临时记录";
INSERT INTO "_dvs_index_临时记录" (fid,rid) SELECT 128,rid FROM "临时记录";
```

此例只用于首次引入新表。全新聊天在迁移后执行初始化，先清空无版本表，再按对应 INIT 建立开场白初值；因此仍须同步编写 INIT。

`[[last_fid]]` 的规则：

- 它是保留文本标记。所有精确匹配的文本直接替换为固定 fid 的 `X'32位十六进制'`，无有效关联时替换为 NULL。
- 只放在 SQL 值位置，外面不加引号。
- 字符串、标识符和注释中的相同文本也会被替换。需原样保留的文字，避免写出完整标记。
- 迁移 SQL 不展开酒馆宏，源世界书不被修改。INIT 单独支持 SQL 字符串内的 `{{user}}`，见[准备 SQL](#为角色卡准备-sql)。

## 数据准备和更新回调

注册必须提供 `narrativePrepare` 和 `beforeGen`。不需要改写提示词数据时直接返回收到的 `tables`；没有业务计算时省略 `preUpdate`、`postUpdate` 和 `virtualTables`。

| 回调 | 输入、返回及发生时间 |
| --- | --- |
| `narrativePrepare({ char, chat, tables, startFid })` | 正文发送前执行，返回正文宏使用的表数据，可异步。`startFid` 为本轮起点的小写 UUID 字符串，空起点为 `null` |
| `beforeGen(state, tables)` | 本轮变量请求准备时执行一次；返回变量数据宏使用的表数据，可异步，自动重试复用已准备请求 |
| `preUpdate(state, newTables, oldTables, patch)` | 补丁计算后、写数据库前执行，返回全部订正后的真实表，可异步。原三参数回调继续生效 |
| `postUpdate(state, newTables, oldTables)` | 默认更新、提交标记保存及实际值读回成功后执行，仍属于必须成功的变量处理链；返回 `void`，可异步，通过管理方法另行写入，整条链成功后关联目标 fid |

在复制或替换 `newTables` 的行前，可用 `patch.isAdded(row)` 判断是否来自本次 `add`，用 `patch.originalRow(row)` 读取对应的 `oldTables` 起点行。比如乙改名为甲，查询仍返回原来的乙。删除甲再同名新增时，新行的两项结果分别为 `true` 和 `undefined`。作者自行复制的行无法查询来源。

编剧按历法结算时，还可用 `patch.normalizeStoryDate(text)` 把模型日期转换为本楼纪年下的工程格式，无效日期返回 `undefined`。未启用历法或没有编剧结算任务时不提供此方法。

同一份起点数据需要复现一次选择时，可用 `DVS.stableRandom(['演绎片段', startFid ?? 'opening', 角色名])`。函数接受由字符串和有限数值组成的有序数组，同步返回大于等于 0、小于 1 的数值。按概率命中用 `r < p`，从候选列表选一项用 `候选[Math.floor(r * 候选.length)]`。同一人物有多个事件时，可将原数组下标追加到种子。剧情自定义函数可直接用 `ctx.startFid` 与 `ctx.stableRandom` 得到相同取样。

`beforeGen` 收到完整起点的独立副本，它的返回值只供提示词。补丁始终从完整起点的另一份副本计算，不会因作者隐藏了提示词字段而删除数据库字段。`oldTables` 也是本轮完整起点的副本，不是上次失败尝试、筛选后的提示词或稍后重查的当前值。

`beforeGen`、`preUpdate` 的 `state` 提供固定的 `char`、`chat`、`fid` 和只读表查询，内部表通过 `state.internal(key)` 显式选择。它们从本轮起点读取。无版本表在本楼尚未提交时取 `128`，已提交时取 `0`。修改待写入普通表请改 `newTables`。只有开场白时，有版本表重做使用空起点，fid 为 null；无版本表按提交标记读 `0`，初始化后的 `0` 为空。`postUpdate` 的 state 对应成功后的目标层，具有非空 fid 和管理方法，无版本表使用 `128`；其 newTables 包含数据库实际默认值。两份表快照不会随随后管理操作改变。

默认回调表资料只含普通表。`preUpdate` 返回值须恰好包含全部真实普通表；用 `[]` 明确清空一张表。遗漏表、未知表、未知列、缺少完整业务键或未移除虚拟表会拒绝写入。已有行不能靠省略原有列伪装成新增行；新行省略的列交给 SQLite 默认值处理。生成列只读，写入后由 SQLite 重算。DVS 比较最终数据和完整起点，只为实际变化建立行版本，并建立目标索引；内部表按相同起点继承，由显式管理方法写入。

`preUpdate` 的返回数据和默认更新在同一事务提交。`postUpdate` 使用管理方法产生后续事务；失败时本次链失败，不采用失败目标 fid，但已提交的数据库写入与本楼提交标记保留，无版本表的当前 `128` 也不会自动撤销。有本次模型请求时，响应链失败会在配置次数内重试，每次从同一起点生成新的目标版本；没有模型请求时直接报错。若 postUpdate 自身多项修改需要共同成功，请使用 `state.transaction()`。直接 Helper SQL、网络或界面副作用不受默认事务保护，自动重试也不承诺这些副作用只发生一次。

`preUpdate` 确认模型缺少必要资料时，可抛出 `Object.assign(new Error('裴安缺少新增事件'), { retryNotice: '若本楼为「裴安」建档，请在本次完整结果中先提交人脉新增命令，并把同名新增事件放在他本楼事件的第一项。' })`。DVS 在自动重试时把这句要求放进 `<retry_notice>`，标明任务为 `tables`。原错误仅用于本地诊断。提示应写明人物或业务键及本次填写要求，模型不会看到上次回包。脚本能直接修正的内容在回调内处理即可。

核心在默认事务成功后立即保存回复的 `tablesCommitted: true`，再读回与执行后处理。无版本表已提交本楼的重试从 `0` 重建 `128`，后处理失败不重复推进；重新生成或新 swipe 保留本楼既有标记，清除扩展记录不清除它。标记不表示后处理成功。标记保存失败则停止后续读回、后处理和模型重试；数据库提交与消息标签保存之间异常中断不提供自动一致性恢复。

### 模型补丁格式

变量任务通过公共包装返回 `{ tables: { cot?, data: { Analysis, UpdateCommands } } }`，模型须在 data 中填写 Analysis、UpdateCommands 两个数组，可选 cot 是展示分析。公共层将 data 交给变量扩展，业务回调不接收包装或 cot。模型不编写 SQL，也不提供内部 `rid`、`fid`、行序号或拼接路径。

| 操作 | 要提供的字段 | 前提与结果 |
| --- | --- | --- |
| `add` | `reason, op, table, keys, value` | 行不存在；`value` 是新行业务字段对象，缺省列交给数据库 |
| `remove` | `reason, op, table, keys` | 行存在；移除当前目标中的该行 |
| `delta` | `reason, op, table, keys, field, value` | 行和数值字段存在；把有限数值变化量加到原值，负数表示减少 |
| `replace` | `reason, op, table, keys, field, value` | 行存在，字段已声明；替换该字段 |

每条命令的 `keys` 都须准确包含注册的全部业务键。复合键按字段名定位，顺序任意，字符串和数字不自动转换。`add.value` 若再次写入键字段，类型和值须与 `keys` 一致；不能写生成列。命令按数组顺序执行并逐项检查存在条件，同键替换应先 `remove` 再 `add`。

`Analysis` 用于引导模型分析及记录展示，每项提供 `reason, table, keys`，可选 `field`。运行时只校验并执行 `UpdateCommands` 的业务定位和操作前提，合法命令可独立于分析条目生效。缺少分析数组时按空数组处理，无法展示的分析条目略过。单条命令省略 `reason` 时补空串。缺少 `UpdateCommands` 或有命令无法执行时仍要求重答。两个空数组表示没有业务变化，仍会为回复建立完整数据关联。命令检查不能证明模型没有漏掉剧情变化。

真实表的顶层字段和键只接受其存储规则允许的值；数值须有限，整数及 `delta` 的原值和结果须在 JavaScript 安全整数范围。普通对象、数组写成 SQL TEXT，读取不自动解析。真实表顶层布尔不符合 Helper 绑定规则，会明确拒绝；JSON 对象内部的布尔可以保留。虚拟表按声明检查顶层 JSON 类型，不额外解释嵌套业务数值。

三种输出格式共用同一套响应解析和补丁检查规则。提示词要求模型只返回一个完整的 JSON 对象。DVS 也能从单个 Markdown 代码块中读取该对象，允许前置的 `<think>…</think>`、外围说明文字和闭合的 HTML 注释。无法唯一确定完整对象或缺少必需任务的 `data` 时，响应检查失败。

DVS 不自动修复 JSON，不把推理字段或工具调用拼成补丁。cot 只接受非空字符串作为展示分析，不进入回调或 SQL，显示它不证明更新正确。


### 虚拟表输入与写库前计算

模型适合识别“谁收到了什么、数量多少”；固定加减由代码计算。例如真实表 `库存` 使用业务键 `['持有人', '物品']`，字段为持有人、物品和数量，保留数量为 0 的行。规则要求模型只向虚拟表记录本轮已经发生的收支，数量变化用正数表示收入、负数表示支出，不直接修改库存数量。

在现有注册中加入以下片段；`库存` 必须已在 DDL 和 `dvsTableOptions`（或兼容的普通表 `uniqueKeys`）中登记：

```js
virtualTables: {
  收支事件: { keys: ['编号'], fields: {
    编号: 'string', 持有人: 'string', 物品: 'string', 变化: 'number',
  } },
},
preUpdate: (_state, newTables, oldTables) => {
  const inventory = oldTables.库存.map(row => ({ ...row }));
  for (const event of newTables.收支事件) {
    if (!Number.isInteger(event.变化)) throw new Error('收支数量必须是整数');
    let row = inventory.find(row => row.持有人 === event.持有人 && row.物品 === event.物品);
    if (!row) {
      row = { 持有人: event.持有人, 物品: event.物品, 数量: 0 };
      inventory.push(row);
    }
    row.数量 += event.变化;
    if (row.数量 < 0) throw new Error('库存不足，请核对事件');
  }
  // 库存完全从本轮起点和事件计算；其他真实表保留模型的合法修改。
  newTables.库存 = inventory;
  delete newTables.收支事件;
  return newTables;
},
```

例如交付两本书，要记录交付方 `变化: -2` 和接收方 `变化: 2` 两行，并给每个事件不同编号。业务规则负责说明哪些事实需要成对记录；代码只按这张卡的确定规则计算，不把计划中的交付提前记账。无事件时库存保持本轮起点。重试也从同一 `oldTables` 计算，不从上次失败结果继续累加。

`fields` 声明顶层 JSON 类型，支持 string、number、boolean、array、object、null。嵌套字段含义及计算规则由作者写入 RULES 并在回调中处理。`keys: []` 表示至多一行，以 `keys: {}` 定位；模型使用 `add` 建立行，之后可按已有操作替换字段。需要多行时，keys 使用已声明的 string／number 字段并提供完整键，不需要内部编号。

DVS 把声明与真实表结构一起交给模型，输出仍只有 Analysis／UpdateCommands。例如收支事件可输出 `table: "收支事件", keys: { 编号: "交付1" }, op: "add", value: { 持有人: "林溪", 物品: "书签", 变化: -1 }`，并配套同表同键的 Analysis。虚拟表每次请求从 [] 开始，不继承历史，不来自 beforeGen 的提示词副本，不建立数据库表或索引。

回调返回前必须删除全部虚拟表，包括空表。没有清除、返回未知真实字段或漏掉真实表都会明确报错。虚拟表不进入 SQL；真实表的完整键、已有列、生成列及事务检查继续有效。

虚拟表名不得与真实表名冲突，也不能使用 `rid`、`fid`、`_dvs_` 或 `__stsh_` 保留名／前缀。字段名遵守相同保留规则，至少声明一个字段；键字段须已声明为 string 或 number，不能重复。

## 主动更新最新回复的变量

```js
await DVS.regen();
const current = await DVS.getState();
```

`regen()` 不重新生成正文，只更新最新一条未隐藏 AI 回复当前 swipe 的变量，与面板「重新更新」相同。它不检查自动更新的正文长度门槛，空胶囊或旧胶囊无法解析也不阻止重算。

重算使用本轮更新前的状态，不在本轮结果上再次累加。开场白的普通有版本表从空数据开始，不重跑普通表 INIT。编剧按当前开场编号恢复世界信息和事件记录，沿用本聊天已确认的[开局变量](#开局变量)。无版本表按本楼提交情况选择起点，见[数据准备和更新回调](#数据准备和更新回调)。模型使用哪些正文和世界书条目，见[变量提示词怎样取材](#变量提示词怎样取材)。

自动更新和手动 `regen()` 期间，酒馆输入框显示停止按钮，暂不能发送下一轮。停止按钮会取消变量请求；已提交的数据库修改不会撤销，错误会说明是否已提交及关联。请求和已开始的处理结束后恢复发送。

在模型请求或重试等待中停止，若本轮默认更新没有改变原数据，原先已确认的变量可立即通过 `getState()` 重新读取，无须刷新页面。没有旧变量的回复不会凭空获得变量；此前结果未确认，或本轮写入／关联结果无法确认时，读取保护仍保留。恢复读取不改变变量，不另发 `onUpdate` 通知。

处理期间可通过“正文分析”胶囊查看运行状态。作者界面应读取或订阅下面的进度，不依靠酒馆弹出的通知判断更新是否结束。

### 更新进度

作者状态栏可用以下接口让按钮同时响应自动和手动更新；中途挂载也应先读取当前状态。`onUpdate` 仍用于读取更新后的业务数据，不能代替进度订阅。

```js
function showUpdateStatus(status) {
  updateButton.disabled = status.phase !== 'idle';
  const updating = status.phase !== 'idle' && status.variable;
  updateButton.textContent = updating ? '正在更新变量…' : '重新更新变量';
}
showUpdateStatus(DVS.getUpdateStatus());
const unsubscribeStatus = DVS.onUpdateStatus(showUpdateStatus);
// 状态栏卸载时调用 unsubscribeStatus()。
```

`getUpdateStatus()` 返回当前注册、当前聊天的独立进度副本；`onUpdateStatus(callback)` 返回取消订阅函数，注册注销时清理。切聊天按新目标通知，不把旧聊天的进行中状态用于新聊天。监听失败不改变变量处理结果。

| 字段 | 含义 |
| --- | --- |
| `phase` | `idle` 空闲、`preparing` 准备、`requesting` 请求、`retrying` 等待重试、`processing` 处理补丁及后续步骤 |
| `inputStage` | 输入增强模型阶段，`preReq` 为前置处理，`userReq` 为剧情编排，其他阶段省略。切换阶段后重新计次 |
| `attempt` | 当前尝试从 1 开始，首次请求前为 0；等待重试时是刚失败的编号 |
| `maxAttempts` | 本轮最多尝试次数，尚未读取配置时为 0 |
| `retryDelayMs` | 本次模型配置的重试间隔，未读取配置时为 0；只在 `retrying` 时表示正在等待，不是实时倒计时 |
| `variable` | 正文变量处理及其独立记忆压缩的目标，含 `messageId` 和 `swipeId`。`success` 只在本次结束的 `idle` 通知中提供 |
| `memoryCompression` | 仅独立记忆压缩期间存在，含本批待整理 L1 的 `start`、`end` 楼号；此时尝试次数和间隔属于压缩请求 |

`idle` 时数字均为 0。界面在非 `idle` 时禁用更新按钮，等待重试可显示 `attempt + 1`。中途挂载要先读取状态，不能只依靠自己的点击 Promise 判断自动更新是否忙碌。

本楼变量、记忆及消息关联保存后才开始独立压缩。压缩失败或停止会报告未完成，保留本楼已保存的更新和未消费材料；不会重新执行变量更新。压缩落定前仍不可发送下一轮。

界面需要播放完成提示时，检查 `status.phase === 'idle'`、`status.variable?.success === true` 以及目标楼号和 swipe 仍对应当前显示。读取当前进度和首次订阅不会收到上次处理结果。自动更新和手动重做都由该通知交付，手动 Promise 用来等待并向用户说明错误。

### 更新结果与错误


`await DVS.regen()` 等待本次变量处理及关联保存、周期清理、通知结束。每次模型重试复用准备好的请求，从同一本轮起点计算。输出未通过校验时，最后一条 `user` 消息可附加 `<retry_notice>`，提示模型改正业务键等错误。模型须重新返回完整结果，DVS 不拼接两次回包。回调中哪些修改已经提交、失败时哪些不会撤销，见[数据准备和更新回调](#数据准备和更新回调)。

重试次数耗尽后，按目标回复是否已有数据关联处理：

| 目标回复 | 全部尝试失败后 |
| --- | --- |
| 新生成的正文、新 swipe，或独立重做尚无关联的回复 | 报告变量更新失败，回复沿用本轮起点的 fid。若起点没有 fid，回复也没有变量版本。关联保存成功后检查周期清理，并通过 `onUpdate` 通知面板重读 |
| 独立重做已有关联的回复 | 保留原 fid 和 AI 胶囊；失败尝试的有版本数据按孤儿清理规则处理，无版本表保留实际已提交的当前槽位 |

模型返回可解析 JSON 但响应处理链失败时，不把失败建议写入 AI 胶囊；已经成立的系统提交标记不清除。整条业务链成功后的目标 fid 关联与胶囊保存失败不重试模型，按实际已确认结果报告。支持范围见[本篇限制](#支持范围)。

| 失败 | 是否自动再请求模型 |
| --- | --- |
| 模型发送、接收、公共 JSON 解析失败 | 在配置次数内重试完整请求 |
| 有本次模型请求时，必须成功的响应处理入口失败，包括补丁、preUpdate、SQL、实际值读回或 postUpdate | 在配置次数内重试完整请求；新目标版本、同一起点，不采用失败版本 |
| `beforeGen`、扫描或请求模板准备失败 | 停止，不重复请求准备 |
| 没有本次模型请求的处理失败，或主动停止、目标失效 | 停止，按实际结果收尾 |
| 版本关联、胶囊保存或后续周期清理失败 | 不重试模型，交付已确认的业务与保存结果 |

单次超时只覆盖模型请求到完整响应体，不包含回调、SQL、聊天保存和后处理；取消不保证远端停止计费。自动重试不重跑 beforeGen 或请求准备，补丁通过才执行 preUpdate，重试共用固定起点和本轮选择的世界书条目。失败沿用不调用 postUpdate，不能把它当成空补丁成功。

## 查看变量模型原始建议

正文尾部的“正文分析”胶囊展示模型对本轮变量的建议。展开后可查看实体分析、更新命令，以及模型返回的可选检查文字。命令可以按新增、删除、修改或增减筛选；具体操作见[查看变量更新面板](dvs-author-guide.md#查看变量更新面板)。

这里显示的是模型建议，不是数据库最终值。`preUpdate` 可以订正建议，`postUpdate` 还可以继续修改数据。要核对实际结果，使用面板的「楼层数据」，或通过 `DVS.getState()` 查询对应回复。有版本表能从关联版本取回当时的行。无版本表在「更新前」「更新后」两侧有可读关联时，均显示当前 `128`。

- 「无数据」表示胶囊没有保存模型记录，不表示业务表一定为空。
- 「数据异常」表示胶囊内容无法解析，可展开查看错误。
- 「更新中」「出错」「已取消」是当前会话的运行状态，刷新后不保留这些状态字样。
- 失败尝试的建议不会覆盖已保存记录。只有最新一条未隐藏 AI 回复提供「重新更新」，效果与 `DVS.regen()` 相同。

需要读取胶囊的脚本可从 `records.tables` 取得成功处理的 `Analysis`、`UpdateCommands`，从 `analyses` 取得非空 `cot`。旧格式记录只用于展示，不会重放其中的命令。

## 状态栏标签与刷新

楼层内嵌状态栏在变量处理链（含 `postUpdate`）成功并确认消息关联后，由 DVS 随 AI 胶囊保存自动补齐 `<DVSPanelPlaceHolderImpl/>`，去重并放在当前叙事正文之后、胶囊数据块之前，再由作者的仅格式显示正则替换成状态栏。独立悬浮状态栏可按[场景指南](statusbar-guide.md#制作悬浮状态栏)查询和订阅数据，不依赖正文占位。

自动流程为有效 AI 回复保留 `<DVSData type="ai">…</DVSData>` 胶囊，records 为空时显示“无数据”；已有胶囊在处理成功前保持原记录，开场白 INIT 不写生成记录。整条变量处理链成功后保存目标关联，并把业务记录、可选分析与摘要一起写入胶囊，使用酒馆助手的单楼层刷新。不刷新页面，不重新生成正文，不改其他 swipe 或无关消息变量。模型失败后已确认沿用起点时，胶囊保持原内容；更新失败继续报错。变量与关联已成功而胶囊保存失败时单独报告，不重复执行变量更新。

已有标准标签会从模型上下文副本中移除，聊天文件保留原始标签；不删除其他 HTML。正文完成自动触发与主动 `DVS.regen()` 共用同一流程。作者已有楼层内嵌界面时，通过 `DVS.getState({messageId, swipeId})` 读取指定回复的数据，并自行管理界面和卸载。

## 记忆扩展

作者在注册脚本变量中设置 `dvs.exts.memory: true` 启用内置记忆扩展，通过 `dvs.config.memory` 配置模块和默认值。四项模块开关、`时间地点要求`、`写作要求`、`预筛选` 由作者限定。`DVS.getConfig('memory')` 读取合并后的有效配置。`DVS.setConfig('memory', patch)` 只保存允许覆盖的叶字段。随卡配置写入注册脚本变量。

逐楼记忆随变量更新请求生成，阶段和背景由独立压缩请求整理。独立压缩默认跟随变量更新模型，本机模型配置 ID 不随卡分发。古风探案卡的最小配置、两项时间地点要求的区别及开场白初值见[为角色卡配置记忆](memory-guide.md)。

## 读取剧情历法

角色卡脚本在 DVS 就绪后调用 `await DVS.getStoryCalendar()`，取得插件提供的历法库。历法 JS 和 WASM 随插件分发，首次使用时加载 WASM，同一页面内的调用共用已加载的实例。卡片保存自己的历法设置及当前分支的纪年。

```js
await waitGlobalInitialized('DVS');
const calendar = await DVS.getStoryCalendar();
const day = calendar.dayOf({ year: 1629, month: 6, day: 1 });
const time = calendar.formatTime({ system: 'gregorian', clock: '24h' }, 510); // 08:30
```

完整方法与参数类型见扩展包内的 `types/script-writer/calender/index.d.mts`。

## 打开剧情查看器

原卡使用内置调试条目的开发卡，或给正式卡挂载开发包 ZIP 中的原卡调试世界书。每个运行中的 DLC 都使用调试版。重新加载角色卡后，`DVS.hasStoryViewer()` 为真时，酒馆助手的「剧情调试」按钮调用 `DVS.openStoryViewer()`，打开当前开场白的原图。缺少任一包的调试资料时，酒馆助手和楼层入口同时隐藏，剧情仍可运行。DLC 节点的定义链接带有包 UUID。聊天楼层的同名按钮打开该楼的剧情。用户输入楼显示前一条有效正文所选回复的状态，以及本次输入已有的增强记录。正文楼显示该回复结算后的世界信息、事件和记录。切换 swipe 后重新打开即可对照另一条回复。

左侧线路栏可以收起。默认依次列出已开始、已完成、未开始的线路，同一状态下最近更新的回合排在前面。点「排序」可切换为名称升序或降序。

在「提示词」中，开场时就能用输入框当前的文字预览条件判断。条件判断完成可预览剧情编排，编排完成可预览正文注入，有正文即可从该回复预览后处理。查看预览不会请求模型或推进剧情。阶段执行失败时，对应页签会标记「出错」，前置资料齐全时仍可预览。 有调试图时，本轮用户消息可查看完整的前置组合请求。重开后显示保存的编剧片段、实际答案和采用情况，不会用当前资料重建旧请求。

点击左侧线名可展开资料并跳到该线的 `<storyline>` 段首。再次点击可回到段首，本阶段没有引用这条线时会在原处提示。搜索框按当前页签的提示词原文顺序查找，命中时自动展开折叠的片段。用上下箭头或 Shift+Enter、Enter 跳到上一处、下一处，首尾可循环。回看执行记录时，所选线路有相关事件才显示事件筛选框。

在原图点开交互事件，详情会列出本次采用的组件、实际参数、确认记录与完结值。「提示词 → 正文注入」可核对 `story_interaction` 当次交给正文的原文。同一输入下的两条回复共用一份订单。分别查看两条回复，可以对照各自是否已写入完结、后续事件推进到了哪里。旧回复没有保存这些资料时，查看器会标明未记录。

注册完成后，作者脚本用 `DVS.storyEvents()` 取得原卡和已挂载 DLC 合并后的正式事件全名，如 `渡口/抵达渡口`。需要把存档记录和当前标题对应起来时，调用 `DVS.storyEvents({ details: true })`。两种调用都同步返回数组，没有编剧剧情时返回空数组。

例如「抵达渡口」改名为「问渡」后，重新加载角色卡，详情中同一事件会显示为 `{ id: 'arrive', line: '渡口', title: '问渡' }`。按 `id` 匹配所选回复分支的「编剧事件」表中「事件ID」一列，就能用新标题展示原来的记录。事件出现在定义中只表示可以引用。该分支是否已经完结，要看对应行的「结束回合」是否大于等于零。

作者脚本也可以调用 `DVS.openStoryViewer({ messageId: 2, swipeId: 1 })` 查看第 2 楼的第 1 号回复。省略 `swipeId` 时取该楼当前选中的回复。「数据集」查看所选分支的变量，从「提示词」中的字段进入则显示那个阶段保存的实际取值。查看器及历法由插件加载。

## 主世界书版本检查

可选方法签名：

```ts
lorebookVersionCheck(options: {
  onExpired: 'WARNING_MESSAGE' | 'AUTO_UPDATE';
}): Promise<void>;
```

独立酒馆助手脚本启动时调用一次：

```js
await waitGlobalInitialized('DVS');
await DVS.lorebookVersionCheck({ onExpired: 'AUTO_UPDATE' });
```

方法比较当前单人角色卡的 `data.character_version` 与当前主世界书中唯一版本条目的内容，不依赖变量开关或业务注册。新名称为 `[DVS:版本]`，旧 `[DVS_VERSION]` 继续兼容；按归一化后的版本条目总数检查唯一性，条目是否启用不影响读取。不扫描附加、全局或聊天世界书，也不从内嵌世界书补足版本。两侧版本均去首尾空白和可选的单个 `v`／`V` 前缀，按严格三段 SemVer 比较，支持预发布标识，构建元数据不影响优先级。例如 `0.2.0`、`v0.2.0` 有效，`0.2`、`vv0.2.0` 和前导零无效。卡片／世界书内容版本与 DDL 迁移版本各自维护。

主书版本相同或更高时正常完成，不提示、不更新。缺少当前单人角色、主书、唯一版本条目或有效版本时报告具体原因，不推定过期。主书较旧时，`WARNING_MESSAGE` 只提示过期；`AUTO_UPDATE` 先显示原生确认框，说明书名、双方版本及保留本地修改的方式。取消时正常返回，不读取内嵌来源、不写入数据。

点击“备份并更新”后，DVS 取得卡片内嵌的新版，把玩家现用的原书另存为备份。只有酒馆明确回复备份写入成功，才用新版覆盖原书；书名、主书关联和附加书列表保持不变。未收到备份成功回复时，提示“原世界书备份失败，请手动备份后重新导入卡内世界书”，停止更新。覆盖完成后核对主书内容、版本和关联；主书版本仍落后时报告更新未解决版本问题。

成功框显示新书、版本和旧书名，只有玩家点击“刷新页面”才重新加载整个酒馆页面；Esc 或关闭成功框不刷新。

调用完成返回 `void`，读取、版本格式或更新失败时拒绝 Promise，不刷新页面。如果酒馆已确认备份成功，后续更新失败时提示会给出备份名，便于玩家手动处理。独立脚本不与注册约定先后顺序，也不自动重试或跨刷新恢复。

## 配置变量模型

在插件设置中打开“DVS 配置”，先保存一份模型配置，再在“功能使用”中为变量更新选用它。完整界面操作见[作者手册](dvs-author-guide.md#配置变量模型)。这里补充配置的生效方式、连接参数和作者入口。

### 保存和选用配置

新增、修改或复制模型配置后，需要点「保存」才会用于请求；点「取消」保留原值。复制也会复制当前存储空间的密钥，之后两份配置可以分别修改。要删除正在使用的配置，先在“功能使用”中换选其他配置。

“功能使用”的下拉框选中即保存，保存失败会恢复原选择：

- “变量更新”未选模型时，正文生成后不自动更新变量。
- “输入增强”可使用固定配置，也可“跟随变量更新”。是否启用输入增强及其中哪些功能，由角色卡各自决定，见[输入增强接口](input-enhancement-api.md#输入增强接口)。
- “前置处理”可使用固定配置，也可“跟随输入增强”。需要新成果时，启用编剧的每次预处理都要预估行动结束日期，即使没有条件题也发送。有题时一并回答。没有编剧时，只有实际提交了[预筛选任务](input-enhancement-api.md#作者配置预筛选)才请求。能整组复用时跳过前置与正式请求。

三个用途的模型选择属于酒馆账户，切换角色卡后沿用。每次处理使用开始时已保存的配置，中途修改从下一次处理生效。插件设置入口可直接管理模型，角色功能配置需要有效注册。

### 连接地址与密钥

API 地址填写 `http` 或 `https` 的 OpenAI 兼容基础地址，通常到 `/v1`，不要填完整的 `/chat/completions`。DVS 不自动补 `/v1`；地址不能包含凭据、查询参数或片段。模型名可以手动填写，也可以点「获取」后选择，列表为空时仍可手填。无认证服务可不填 API Key。

API Key 输入框不会显示已保存密钥。已有密钥时留空表示保持，填写新值才替换。要删除密钥，点「清除密钥」并保存；点「撤销」或取消编辑则保留原值。若显示“状态未确认”，说明读取失败，不能当作没有密钥。

普通参数保存在酒馆账户的扩展设置中，密钥单独保存在当前 SQLite 存储空间的 root 数据库，使用本机明文。其他可信脚本、数据库查看器和备份可能读取密钥。切换存储空间后需重新读取密钥状态。两处保存分别报告结果；数据库后台保存的含义见[错误与保存](#错误与保存)。同一页面使用保存后的新配置，其他酒馆页面刷新后取得修改。

### 在开场白提供配置入口

在开场白原文中加入精确标签 `<DVSConfig/>`。DVS 识别并启用本卡脚本后，会在标签位置显示配置面板。声明了开局变量的卡，玩家在确认开局前就可以查看和修改配置。标签放在普通正文或独立段落中；代码块里的标签只作为示例显示，不生成面板。

已有配置时面板默认收起，显示三个用途的配置名、API 地址及跟随情况。点头部展开。没有配置时默认展开。它与插件设置共用已保存配置，一处保存后另一处立即同步，各自未保存的编辑仍保留。插件设置入口也可直接打开。

插件会自动处理标签的显示，并在发送给模型时移除它，作者无需另配正则。已有的仅提示词删除规则可以保留，不要添加会在显示时删除该标签的规则。

### 历史与缓存

插件设置和开场白配置面板都可调整这两项设置。点开关或在改好条数后按回车、离开输入框时保存，两处面板同步。模型换选或改为跟随时，条数和开关沿用已有值。

| 操作 | 结果 |
| --- | --- |
| 在「历史与缓存」填「额外历史正文」 | 变量更新、输入增强和前置处理使用同一条数，默认 2。只计算较早的 AI 原文，填 0 时省略这些原文 |
| 在「历史与缓存」点「缓存优化总开关」 | 「关闭」和「全部开启」一起设置三项。「部分开启」表示三项开关不一致 |
| 在「功能使用」的模型选择下方点「缓存优化」 | 只切换这个用途，三项初始均关闭。开启后会调整模型请求的消息顺序。启用记忆时，历史正文可在两次整理间逐楼追加，整理后收回至设定条数。缓存命中和费用以服务用量记录为准 |

这些设置只影响 DVS 的三个请求。酒馆生成正文时，仍按记忆设置中的「原文楼层」和酒馆的上下文预算保留原文。

升级时，DVS 按变量更新、输入增强、前置处理的顺序，从第一个已选模型中取出原条数。都未选择时取第一份保存的模型配置。每个用途保留原先实际使用的缓存开关，包括跟随其他模型得到的值。

### 参数与输出格式

| 参数 | 默认值 | 有效范围或含义 |
| --- | ---: | --- |
| 流式调用 | 关闭（stream=false） | 开启后流式接收响应；两种方式都在收齐结果后执行变量更新 |
| 最大回复 | 65535 tokens | 正整数，所选功能模型请求的输出上限 |
| 温度 | 1 | 0–2 |
| 频率惩罚／存在惩罚 | 0 | 各为 -2–2 |
| Top P | 1 | 0–1 |
| Top K | 0 | 非负整数，0 不发送 |
| 最小正文 | 0 字符 | 非负整数。按变量更新所选模型配置，去掉 DVS 胶囊、HTML 注释和标签后，正文长度严格大于此值才自动请求。手动「重新更新」或 `DVS.regen()` 不检查此值 |
| 最多请求 | 3 次 | 正整数，含首次请求，1 不重试 |
| 重试间隔 | 1000 毫秒 | 非负有限毫秒数 |
| 超时 | 300 秒 | 单次请求的上限，大于 0 的有限秒数，只约束模型请求 |

温度 1、惩罚 0、top p 1、top k 0 省略发送，由服务采用默认值；这不强制服务使用这些值。DVS 不继承正文模型当前的采样设置。非法输入会阻止保存和请求，合法值是否被服务接受以实际请求为准。

“附加请求参数”填写 JSON 对象，留空等同 `{}`，非法地址、数值或 JSON 会阻止保存和请求。「DeepSeek 关闭思考」按钮只在表单中写入 `{"thinking":{"type":"disabled"}}`，保留其他参数，不自动保存或发送请求。

附加参数不能覆盖 `model`、`messages`、`prompt`、`stream`、token 上限、采样、工具调用、`json_schema`、`chat_completion_source`、`custom_*` 或鉴权字段；密钥只填密钥框。`response_format` 由 DVS 按所选格式管理，不能通过附加参数覆盖。

初始输出格式为 `text`，不发送 `response_format`，仍要求 DVS JSON 补丁；`json_object` 发送对象约束；`json_schema` 发送完整 DVS schema，使用 `strict: false` 以允许新增行省略默认列。三种格式最终都做本地协议和数据库检查，不根据模型名称自动推断支持，也不在失败后静默降级。

「测试」先用小 JSON 示例检查连接，再依次试 JSON_Schema、JSON_Object，最多发送三次请求，可能产生费用。测试不读取聊天或修改变量。若“排除参数”含 `response_format`，只测连接，两种格式均显示未测试。

测试完成后可点「改用推荐格式」并保存。修改连接参数会清除旧结果。网络、认证、限流、超时或取消会使测试未完成，不能当作服务不支持某种格式；取消或超时只停止本地等待，远端仍可能继续生成或计费。

## 独立调用模型

作者脚本可在全局 `DVS` 就绪后直接调用 `DVS.llm(type, messages)`，无须先注册变量功能。例如，使用玩家为变量更新选定的模型概括一段场景：

```js
await waitGlobalInitialized('DVS');
const summary = await DVS.llm('post', [
  { role: 'system', content: '用一句话概括场景，只返回摘要。' },
  { role: 'user', content: '掌柜收起门板时，发现门口放着一封没有署名的信。' },
]);
console.log(summary);
```

`pre` 使用「输入增强」选定的模型配置，`post` 使用「变量更新」选定的配置；两者都可以随时调用。传入非空消息数组，每条消息包含 `role`（`system`、`user` 或 `assistant`）和文本 `content`。DVS 只发送这些消息，不附加聊天、世界书或变量，也不保存楼层记录。

请求沿用所选配置的连接、生成参数及超时，输出格式固定为文本。即使配置为流式，`await` 也直接得到完整回复字符串。每次调用只请求一次，不检查「最小正文」，也不执行配置中的重试；配置不可用或请求失败时，脚本可用 `try/catch` 处理错误。

## 生成 UUIDv7

`DVS.uuidV7()` 和 `DVS.uuidV7('binary')` 返回 16 字节 `Uint8Array`，`DVS.uuidV7('string')` 返回标准 UUID 字符串。两者同步执行，不要求角色已注册，不访问数据库。与 `SqliteHelper.uuidV7` 共用[生成规则](../../st-sqlite-scripting/references/helper-api.md#生成-uuidv7)。

```js
const rid = DVS.uuidV7();
await SqliteHelper.chat.update('INSERT INTO 自管表(rid, 内容) VALUES (?, ?)', [rid, '笔记']);
const messageReference = DVS.uuidV7('string');
```

自管表须先建好。通过 DvsTables 新增记录时，rid 仍由表管理器自动生成。

## 错误与保存

管理方法成功表示数据库事务已提交；SQLite 文件随后由 Helper 在后台保存。数据库提交和聊天中的状态关联分别保存，不能把其中一项成功当成另一项也成功。需要判断文件是否保存、写入失败后怎样继续，见[数据库与保存契约](../../st-sqlite-scripting/references/helper-sql.md)和[错误说明](../../st-sqlite-scripting/references/helper-errors.md)。

| 情况 | 结果与处理 |
| --- | --- |
| 明确回滚 | 不保留失败写入 |
| 写入结果未知（unknown） | 先核对数据库实际结果，不直接重复写入；按 Helper 错误提示恢复 |
| 已提交但对象读回失败 | 报“数据库已提交、对象刷新失败”。相关对象禁止继续管理，请重新 `getState` 核对 |
| 初值已提交但聊天关联失败 | 本页停止初始化；刷新页面后按文件实际关联继续，单开场白仅有一份现存状态时补回关联，不重跑 INIT |

## 支持范围

DVS 用于单人聊天的普通生成、重新生成最新回复和新 swipe；完整 AI 正文成功、变量功能已启用且正文长度超过所选模型门槛时，才会自动请求变量更新。续写、冒充用户、群聊、工具递归和酒馆助手独立生成不在支持范围内。

历史状态只在当前聊天仍保留相应消息和 swipe 关联时可读，不能管理旧层。删除楼层或 swipe、替换版本等可能留下无引用数据的操作累计满 10 次后，DVS 在能确认聊天引用时清理失效关联与无引用业务行。普通追加回复不增加计数。

插件启用时，单人聊天新建的原生分支和检查点使用独立聊天库。DVS 在副本中保留目标聊天全部楼层及 swipe 仍引用的变量数据，之后的变量更新只写入各自的库。已有分支沿用原编号。其他方式复制聊天、导入带编号的角色或聊天，以及插件停用期间创建的副本，均无自动隔离保证。完整备份恢复尚未提供。数据保存、存储模式及插件更新见[安装与日常使用](../../st-sqlite-scripting/references/helper-usage.md)。
