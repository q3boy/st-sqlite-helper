# 数据结构

## 新增数据表

例如，给已有卡增加“任务”表，保存任务编号、标题和状态。先决定旧聊天如何开始使用它：从空任务列表开始，还是在当前楼层补入某条任务。新功能不一定需要给所有历史楼层补同样的数据。

### 修改来源文件

| 要改的内容 | 本例怎样修改 |
| --- | --- |
| DDL | 保留原版本，新增更高版本条目，例如 `[DVS:DDL]v1.1.0` |
| 注册脚本 | 在 `dvsTableOptions` 中增加 `任务: { keys: ['编号'] }`，其余声明保留 |
| 各开场白 INIT | 按该开场白的设定加入任务初值，或者明确保持任务表为空 |
| 变量规则 | 写清何时建立任务、何时完成或取消，以及“计划做”是否算已经建立 |
| 变量数据 | 使用总表宏时会包含返回的任务表；使用分表宏时补上 `[[DVS_DATA_任务:yaml]]` |
| 正文与界面 | 需要展示任务时增加相应读取；准备回调若逐表构造返回值，也要检查是否包含任务 |

上表使用默认的普通、有版本表。旧普通表的 `uniqueKeys` 可以继续沿用；同名表同时出现在两处时，以 `dvsTableOptions` 的整项配置为准。需要由脚本管理的内部数据，见[内部表](../../dvs-docs/references/dvs-api.md#内部表)独立章节；是否保存历史，见[表声明](../../dvs-docs/references/dvs-api.md#注册与查询)。DVS 业务表和楼层索引表不支持 SQL 触发器。

下面的迁移为有版本任务表建立业务表、区间表及只读视图。示例采用默认快照间隔 50。若库内间隔不同，将视图中的两处 50 换成该库的 `_dvs_config.snapshotInterval` 值。楼层索引记录“哪个回复状态使用哪些历史行”，只建业务表还不足以让已有状态读到新行。新增无版本表使用整数 `0`、`128` 索引，已有聊天的初值由迁移同时关联到两槽位，不使用 `[[last_fid]]`；见[角色卡升级](../../dvs-docs/references/dvs-api.md#角色卡升级)。

```sql
CREATE TABLE "任务" (
  rid BLOB PRIMARY KEY CHECK(typeof(rid)='blob' AND length(rid)=16),
  编号 TEXT NOT NULL,
  标题 TEXT NOT NULL,
  状态 TEXT NOT NULL DEFAULT '进行中'
);
CREATE TABLE IF NOT EXISTS "_dvs_range_任务" (
  start INTEGER NOT NULL, end INTEGER NOT NULL CHECK (end > start),
  rid BLOB NOT NULL CHECK (typeof(rid) = 'blob' AND length(rid) = 16),
  PRIMARY KEY (start,rid)
) WITHOUT ROWID;
CREATE VIEW IF NOT EXISTS "_dvs_index_任务" AS
SELECT v.fid, r.rid FROM _dvs_versions AS v JOIN "_dvs_range_任务" AS r
  ON r.start BETWEEN (v.id / 50) * 50 AND v.id AND r.end > v.id;
```

如果旧聊天从空任务列表开始，这段 SQL 已够用。如果作者决定给当前状态加入“整理书架”，在同一个迁移条目末尾加入：

```sql
INSERT INTO "任务"(rid,编号,标题,状态)
SELECT randomblob(16),'整理书架','整理书架','进行中'
WHERE [[last_fid]] IS NOT NULL;
INSERT INTO "_dvs_range_任务" (start,end,rid)
SELECT v.id, CASE WHEN v.id = c.lastId
  THEN (v.id / c.snapshotInterval + 1) * c.snapshotInterval ELSE v.id + 1 END, t.rid
FROM "任务" AS t CROSS JOIN _dvs_versions AS v CROSS JOIN _dvs_config AS c
WHERE v.fid = [[last_fid]];
```

这里的“任务”是本版本新建的空表，所以第二条语句关联本次新行。不要把这段写法直接套到已有且保存了多份历史记录的表上。

DVS 将 `[[last_fid]]` 替换为当前回复的 `fid`（16 字节 UUID），全新聊天时替换为 `NULL`。标记放在 SQL 值的位置，外面不加引号。示例用 `v.fid` 找到对应的内部编号 `v.id`，再按编号写入有效区间。因此全新聊天只建表，随后由该开场白的 INIT 插入初值；已有聊天执行更高版本迁移，不重跑 INIT。完整规则见[角色卡升级](../../dvs-docs/references/dvs-api.md#角色卡升级)。

### 改完怎样检查

1. 用升级前的专用测试卡新建单人聊天，写入一条容易辨认的旧记录。确认 `DVS.getState()` 能读到它后，退出测试聊天。直接复制酒馆聊天文件可能保留相同 `integrity` 或旧字段，无法据此保证独立数据。需要保留原聊天时，使用插件已启用且存储就绪的原生分支或检查点，核对副本拥有独立数据库后再测试迁移。
2. 保持原存储，用新版替换同一张测试卡，保留角色文件名。在酒馆中查看这张卡绑定的主世界书和附加世界书，找到本次新增的 DDL 条目，例如 `[DVS:DDL]v1.1.0`，核对里面的 SQL。如果绑定的仍是旧书，先更新测试用世界书，或导入新版测试书并将角色关联到它。
3. 重开刚才的测试聊天，用 `DVS.getState()` 核对那条旧记录仍在，再读“任务”表。按本次迁移的设计，当前楼层应得到空任务列表，或读到新增的“整理书架”。
4. 另开一个新聊天，核对该开场白的 INIT 初值。

如果选择只关联当前状态，更早的历史楼层没有这些任务是预期结果。确实需要补历史时，先定义每个历史状态应有什么，再编写对应迁移；不能用统一初值冒充当时发生过的事情。

## 修改字段或业务键

先分清是增加字段、改名，还是改变“一行代表什么”。这三种操作对旧数据的影响不同。

例如给物品增加备注，不改变物品的识别方式，可以新增一个 DDL 版本：

```sql
ALTER TABLE "物品" ADD COLUMN 备注 TEXT NOT NULL DEFAULT '';
```

旧历史行会获得空备注，原来的 `rid` 和楼层关联保留。核对各开场白 INIT，按列名插入并采用默认空值时可保持原样。同步修改变量规则，以及需要显示备注的正文或界面。规则要说明“没有提到备注时保持原值”，不要让模型每轮重新编写。业务键没有变化，就无需修改表声明的 `keys`。

| 改动 | 还要核对什么 |
| --- | --- |
| 新增字段 | 旧行默认值是否合适，新聊天初值是否一致，回调有没有固定列清单 |
| 字段改名 | SQL、表声明的 `keys`（或兼容的 `uniqueKeys`）、规则、宏涉及的表、回调和界面查询中是否还有旧名 |
| 删除字段或改变类型 | 旧值怎样保留或转换；若重建表，保留每条历史记录原来的 `rid` 及其关联 |
| 业务键变化 | 每个有效状态中是否仍能唯一定位；筛选数据、查询与模型规则是否使用完整新键 |
| 表改名 | 注册表名、SQL、宏、回调、查询以及 `_dvs_range_<表名>` 和 `_dvs_index_<表名>` 是否同时对应 |

例如从物品“名称”改为“持有人＋名称”，要明确旧物品归谁，先迁移持有人值，再将表声明的 `keys` 改为 `['持有人', '名称']`，保留该表原有的 `internal` 和 `useVersion`。后续查询、筛选和补丁都要提供两个键，不能只在注册中多加一项。

业务结构变更时保留已有 DDL 条目，新增更高版本。新聊天会按版本依序建表和迁移，再执行 INIT，因此旧条目中直接创建或写入有版本表物理索引的 SQL 也要[改用区间表和视图](../../dvs-docs/references/migration-guide.md)。已有聊天只执行尚未成功的更高版本。检查时既看当前状态，也看保留的旧楼层，不能用删除数据库或重跑 INIT 验证升级。更复杂的表重建与关联要求见[角色卡升级](../../dvs-docs/references/dvs-api.md#角色卡升级)。
