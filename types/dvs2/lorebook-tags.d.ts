import type { LorebookTags } from './types';
declare const promptPurposes: readonly ['剧情规划', '筛选规则', '世界书筛选规则', '变量筛选规则', '变量规则', '变量数据', '变量COT'];
export type PromptPurpose = (typeof promptPurposes)[number];
export declare function extensionPurpose(name: string): "" | "世界书筛选规则" | "剧情规划" | "变量COT" | "变量数据" | "变量筛选规则" | "变量规则" | "筛选规则" | undefined;
/** 仅在内置任务读取专用资料后使用，普通扫描仍跳过全部扩展条目。 */
export declare function promptTags(name: string): LorebookTags;
export declare function parseLorebookTags(name: string): LorebookTags;
export declare function parseMetadataSuffix(name: string): string | undefined;
export declare function isUserRule(tags: LorebookTags): boolean;
export {};
