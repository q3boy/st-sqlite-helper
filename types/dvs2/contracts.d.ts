import type { DvsApi as TablesApi, DvsFloorData } from './ext/tables/contracts';
import type { UuidV7Api } from '../uuid-v7';
import type { CalendarLibrary } from '../script-writer/calender/index.mjs';
export * from './ext/tables/contracts';
export type * from './author-contracts';
export type { MemoryConfig, MemoryConfigPatch } from './ext/memory/contracts';
export type { ModelTask, UserTaskAvailability } from './types';
export type ExtensionKey = string;
export type ExtensionOverrides = Record<ExtensionKey, boolean>;
export interface DvsScriptConfig {
    enabled: boolean;
    exts?: ExtensionOverrides;
    config?: Record<ExtensionKey, Record<string, unknown>>;
}
export interface DvsConfigApi {
    getExtension(key: ExtensionKey): Promise<boolean>;
    setExtension(key: ExtensionKey, enabled: boolean): Promise<boolean>;
    getConfig(key: ExtensionKey): Promise<Record<string, unknown>>;
    setConfig(key: ExtensionKey, config: Record<string, unknown>): Promise<Record<string, unknown>>;
    getInject(): Promise<{
        filter: boolean;
        plot: boolean;
    }>;
    setInject(flags: {
        filter: boolean;
        plot: boolean;
    }): Promise<{
        filter: boolean;
        plot: boolean;
    }>;
}
export interface ExtensionEntry {
    book: string;
    uid: number;
    order: number;
    /** 去除扩展标签后的完整名称。 */
    name: string;
    content: string;
}
export type ExtensionFormat = 'text' | 'json' | 'yaml';
export interface StoryEventDetail {
    id: string;
    line: string;
    title: string;
}
export interface ExtensionReader {
    (prefix: string, options?: {
        format?: 'text';
        signal?: AbortSignal;
    }): Promise<ExtensionEntry[]>;
    (prefix: string, options: {
        format: 'json' | 'yaml';
        signal?: AbortSignal;
    }): Promise<(ExtensionEntry & {
        data: unknown;
    })[]>;
}
/** Author-facing API; execution and UI internals are not part of the declaration package. */
export interface DvsApi extends TablesApi, DvsConfigApi, UuidV7Api {
    /** 按业务名称前缀读取当前角色绑定的扩展条目，注册前可用。 */
    getExtensionEntries: ExtensionReader;
    /** 读取本聊天确认的开局变量。 */
    env(name: string): string;
    /** 展开作者标记的开局变量。未声明变量时返回原文。 */
    replaceEnv(text: string): string;
    yaml: {
        parse(text: string): unknown;
        stringify(value: unknown, options?: {
            lineWidth?: number;
        }): string;
    };
    /** 从有序的字符串和有限数值种子中稳定取样，返回 [0, 1) 的数值。 */
    stableRandom(seeds: readonly (string | number)[]): number;
    /** 从当前插件目录按需加载剧情历法。 */
    getStoryCalendar(): Promise<CalendarLibrary>;
    /** 本次注册的主剧情与已挂载扩展包的正式事件全名，格式为“线名/事件名”。 */
    storyEvents(): string[];
    /** 事件 ID 与本次注册的线名、标题。进度另从选定分支的编剧事件表读取。 */
    storyEvents(options: {
        details: true;
    }): StoryEventDetail[];
    /** 注册已就绪，且原卡及全部运行中的扩展包都有调试图。 */
    hasStoryViewer(): boolean;
    /** 用已挂载的调试图查看指定楼层。省略目标时查看当前开场白。 */
    openStoryViewer(target?: {
        messageId: number;
        swipeId?: number;
    }): Promise<void>;
    llm(type: 'pre' | 'post', messages: readonly {
        role: 'system' | 'user' | 'assistant';
        content: string;
    }[]): Promise<string>;
    regen(target?: {
        messageId: number;
        swipeId?: number;
    }): Promise<void>;
    readFloorData(target: {
        messageId: number;
        swipeId?: number;
    }): Promise<DvsFloorData>;
    /** 按输入顺序保留当前聊天中仍有对应 AI 回复的有效逐楼摘要楼号。 */
    filterMemoryFloors(floors: readonly number[]): number[];
    stop(): void;
}
