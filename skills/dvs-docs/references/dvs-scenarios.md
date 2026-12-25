# DVS 场景开发指南

按你正在做的事情选择一节，不必从头重做整张卡。各节说明要改哪些文件、怎样保留已有数据，以及改完怎样核对。接口参数以[DVS 接口与进阶用法](dvs-api.md)为准；第一次接入可同时查看[作者手册](dvs-author-guide.md)。

| 你要做什么 | 从这里开始 |
| --- | --- |
| 编写随卡扩展，或将别人的扩展接入现有卡片 | [随卡扩展](author-extension-guide.md) · [作者扩展接口](author-extension-api.md) |
| 制作新卡，或让已有设定接入 DVS | [新建卡片或接入 DVS](setup-guide.md#新建卡片或接入-dvs) |
| 增加任务、人物或物品等一张表 | [新增数据表](data-model-guide.md#新增数据表) |
| 增加备注、改字段名或调整对象的识别方式 | [修改字段或业务键](data-model-guide.md#修改字段或业务键) |
| 把数值变成描述，或让代码承担固定计算 | [加工正文数据与计算结果](data-processing-guide.md#加工正文数据与计算结果) |
| 在按钮或脚本中用玩家的模型生成摘要等文本 | [独立调用模型](dvs-api.md#独立调用模型)，无须注册角色卡 |
| 为卡片启用记忆、跟踪案情或规定记忆写法 | [为角色卡配置记忆](memory-guide.md) |
| 减少本轮无关资料，或先安排剧情 | [筛选资料与剧情规划](input-enhancement-guide.md#筛选资料与剧情规划) · [输入增强接口](input-enhancement-api.md) |
| 正文前确认人设、购物或作出选择 | [制作生成拦截界面](generation-interception-guide.md#制作生成拦截界面) · [生成拦截接口](generation-interception-api.md) |
| 在悬浮界面显示当前状态 | [制作悬浮状态栏](statusbar-guide.md#制作悬浮状态栏) |
| 整理旧标签和脚本配置 | [转换旧版卡片写法](migration-guide.md) |
| 制作压缩发布副本、核对解压后的主世界书 | [压缩与分发](compression-guide.md) |
| 查找初值、更新或显示问题 | [按现象检查问题](setup-guide.md#按现象检查问题) |
