import type { JsonValue, SqlInputValue } from '../../../core/binds';
import type { SqlValue } from '../../../vendor/sqljs';
import type { BusinessDatabaseHandle } from '../../../sdk/public-contracts';
import type { StoryInteractionRegistration } from '../story/interaction-contracts';
export type { StoryInteractionContext, StoryInteractionResult, StoryInteractionRegistration, StoryInteractionComponent, } from '../story/interaction-contracts';
import type { DvsPreNarrativeRegistration } from '../pre_narr_ui/contracts';
import type { DvsTableOptions } from './schema';
export type { DvsTableOption, DvsTableOptions } from './schema';
export * from '../pre_narr_ui/contracts';
export type DvsValues = Record<string, SqlInputValue>;
export type DvsTables = Record<string, DvsValues[]>;
export type DvsPromptValue = JsonValue;
export type DvsPromptValues = Record<string, DvsPromptValue>;
export type DvsPromptTables = Record<string, DvsPromptValues[]>;
export type DvsFieldNames = string | readonly string[];
export type DvsDataScalar = null | string | number | boolean;
export interface DvsFieldScope {
    fields?: DvsFieldNames;
    except?: DvsFieldNames;
}
/** Synchronous transformations of copied author data; registered business keys keep their original values. */
export interface DvsDataTable {
    excludeFields(names: DvsFieldNames): DvsDataTable;
    excludeValues(values: DvsDataScalar | readonly DvsDataScalar[], scope?: DvsFieldScope): DvsDataTable;
    replaceValues(from: DvsDataScalar, to: SqlInputValue, scope?: DvsFieldScope): DvsDataTable;
    replaceText(from: string | RegExp, to: string, scope?: DvsFieldScope): DvsDataTable;
    rows(): DvsValues[];
}
export type DvsPromptRow = Readonly<Record<string, SqlValue>>;
export interface DvsPromptTable {
    get(...keys: SqlInputValue[]): Promise<DvsPromptRow | null>;
    row(): Promise<DvsPromptRow | null>;
    rows(): Promise<readonly DvsPromptRow[]>;
    query(condition: string, ...values: SqlInputValue[]): DvsPromptTable;
    orderBy(...columns: string[]): DvsPromptTable;
}
export interface DvsPromptState {
    table(name: string): DvsPromptTable;
}
export interface DvsTemplateState extends DvsPromptState {
    internal(key: string): DvsPromptState;
}
export interface DvsRow {
    [field: string]: any;
    update(): Promise<void>;
    remove(): Promise<void>;
}
export interface DvsTable {
    get(...keys: SqlInputValue[]): Promise<DvsRow | null>;
    row(): Promise<DvsRow | null>;
    rows(): Promise<DvsRow[]>;
    query(condition: string, ...values: SqlInputValue[]): DvsTable;
    orderBy(...columns: string[]): DvsTable;
    insert(values: DvsValues): Promise<DvsRow>;
}
export interface DvsState {
    readonly char: BusinessDatabaseHandle;
    readonly chat: BusinessDatabaseHandle;
    readonly fid: Uint8Array;
    table(name: string): DvsTable;
    internal(key: string): DvsState;
    transaction<T>(callback: (state: DvsState) => T | Promise<T>): Promise<T>;
}
export interface DvsUpdateSourceState {
    readonly char: BusinessDatabaseHandle;
    readonly chat: BusinessDatabaseHandle;
    readonly fid: Uint8Array | null;
    table(name: string): DvsPromptTable;
    internal(key: string): DvsUpdateSourceState;
}
export interface DvsPatchContext {
    /** Only rows from this attempt's add commands, before the author copies or replaces them. */
    isAdded(row: DvsValues): boolean;
    /** The matching row in the callback's oldTables, even after a key change. */
    originalRow(row: DvsValues): Readonly<DvsValues> | undefined;
    /** Missing when this turn has no story calendar. An invalid date returns undefined. */
    normalizeStoryDate?: (date: string) => string | undefined;
}
export interface DvsRegistration {
    scriptId: string;
    extensions?: readonly import('../../author-contracts').DvsAuthorExtension[];
    disabledBuiltins?: readonly import('../../author-contracts').DvsOptionalBuiltin[];
    requiredBuiltins?: readonly import('../../author-contracts').DvsBuiltin[];
    preNarrativeUi?: readonly (DvsPreNarrativeRegistration | StoryInteractionRegistration)[];
    uniqueKeys?: Record<string, readonly string[]>;
    /** 每段最多容纳的版本数，默认 50，创建聊天库时固定。 */
    snapshotInterval?: number;
    dvsTableOptions?: DvsTableOptions;
    /** Request-only rows start empty on every attempt and must be removed by preUpdate. */
    virtualTables?: Record<string, DvsVirtualTable>;
    narrativePrepare(input: {
        char: BusinessDatabaseHandle;
        chat: BusinessDatabaseHandle;
        /** 本轮读取起点的小写 UUID 字符串，空起点为 null。 */
        readonly startFid: string | null;
        tables: DvsTables;
    }): DvsTables | DvsPromptTables | Promise<DvsTables | DvsPromptTables>;
    beforeGen(state: DvsUpdateSourceState, tables: DvsTables): DvsTables | Promise<DvsTables>;
    preUpdate?(state: DvsUpdateSourceState, newTables: DvsTables, oldTables: DvsTables, patch: DvsPatchContext): DvsTables | Promise<DvsTables>;
    postUpdate?(state: DvsState, newTables: DvsTables, oldTables: DvsTables): void | Promise<void>;
}
export type DvsVirtualFieldType = 'string' | 'number' | 'boolean' | 'array' | 'object' | 'null';
export interface DvsVirtualTable {
    keys: readonly string[];
    fields: Record<string, DvsVirtualFieldType>;
}
export interface DvsUpdateStatus {
    inputStage?: 'preReq' | 'userReq';
    phase: 'idle' | 'preparing' | 'requesting' | 'retrying' | 'processing';
    /** One-based current attempt; retrying waits for attempt + 1. Zero before the first request. */
    attempt: number;
    maxAttempts: number;
    retryDelayMs: number;
    /** 正文变量处理的目标。success 只随本次结束的 idle 通知交付。 */
    variable?: {
        messageId: number;
        swipeId: number;
        success?: boolean;
    };
    memoryCompression?: {
        start: number;
        end: number;
    };
}
export interface DvsLorebookVersionOptions {
    onExpired: 'WARNING_MESSAGE' | 'AUTO_UPDATE';
}
export interface DvsInjectFlags {
    filter: boolean;
    plot: boolean;
}
export interface DvsRegisterOptions {
    /** Ends only this registration; it does not cancel SQL already in progress. */
    signal?: AbortSignal;
}
export interface DvsApi {
    readonly CHAR_KEY: '_char';
    getInject(): Promise<DvsInjectFlags>;
    setInject(flags: DvsInjectFlags): Promise<DvsInjectFlags>;
    reInject(): Promise<void>;
    lorebookVersionCheck(options: DvsLorebookVersionOptions): Promise<void>;
    register(options: DvsRegistration, lifetime?: DvsRegisterOptions): Promise<() => void>;
    /** Reports current readiness immediately and stays subscribed across registrations. */
    onRegistrationChange(callback: (ready: boolean) => void | Promise<void>): () => void;
    table(name: string, rows?: readonly DvsValues[]): DvsDataTable;
    getState(target?: {
        messageId: number;
        swipeId?: number;
    }): Promise<DvsState>;
    onUpdate(callback: () => void | Promise<void>): () => void;
    getUpdateStatus(): DvsUpdateStatus;
    onUpdateStatus(callback: (status: DvsUpdateStatus) => void): () => void;
    regen(): Promise<void>;
}
export interface DvsFloorTable {
    columns: string[];
    rows: Record<string, null | number | string | Uint8Array>[];
}
export interface DvsFloorDataSide {
    messageId?: number;
    unavailable?: string;
    rows(table: string): Promise<DvsFloorTable>;
}
export interface DvsFloorData {
    messageId: number;
    swipeId: number;
    swipeCount: number;
    tables: string[];
    before: DvsFloorDataSide;
    after: DvsFloorDataSide;
    ddl(table: string): Promise<string | undefined>;
}
