import type { JSONSchema7 } from '../../../vendor/json-schema';
import type { JsonValue } from '../../../core/binds';
export interface DvsPreNarrativeModelRequest {
    messages: readonly {
        role: 'system' | 'user' | 'assistant';
        content: string;
    }[];
    configId?: string;
    raw?: boolean;
    outputFormat?: 'text' | 'json_object' | 'json_schema';
    schema?: JSONSchema7;
}
export interface DvsPreNarrativePrompt {
    userInput(): string;
    prevNarrative(): string;
    historyNarrative(count: number, options?: {
        preferMemory?: boolean;
    }): string;
    plotPlan(): string;
    expand(text: string): string;
}
export interface DvsPreNarrativeWorldbookEntry {
    book: string;
    uid: number;
    name: string;
    content: string;
    enabled: boolean;
    order: number;
}
export interface DvsPreNarrativeWorldbook {
    getEntries(names: readonly string[]): Promise<DvsPreNarrativeWorldbookEntry[]>;
}
export interface DvsPreNarrativeContext {
    userInput: string;
    plotPlan: JsonValue | null;
    params?: JsonValue;
    result?: JsonValue;
    prompt: DvsPreNarrativePrompt;
    worldbook: DvsPreNarrativeWorldbook;
    requestModel(request: DvsPreNarrativeModelRequest): Promise<{
        content: string;
        finishReason: string | null;
    }>;
    complete(result: JsonValue): void;
    cancel(): void;
    signal: AbortSignal;
}
export interface DvsPreNarrativeComponent {
    mount(container: HTMLElement, context: DvsPreNarrativeContext): () => void;
    mountResult(container: HTMLElement, result: JsonValue): () => void;
    toPrompt(result: JsonValue): string | Promise<string>;
}
export type DvsPreNarrativeRegistration = {
    key: string;
    buttonText?: string;
    insist?: string;
    paramsSchema?: JSONSchema7;
    validateParams?(params: JsonValue): boolean;
    narrativeEntriesSkip?: readonly string[];
    component: DvsPreNarrativeComponent;
    trigger?: 'direct';
    condition: string;
};
export type PreNarrativeSelection = {
    key: string;
    storyNodeId?: string;
    name?: string;
    params?: JsonValue;
};
export type ConfirmedPreNarrativeRecord = PreNarrativeSelection & {
    result: JsonValue;
};
export type PreNarrativeUiRecord = {
    key: null;
} | PreNarrativeSelection | ConfirmedPreNarrativeRecord;
export declare function isJsonValue(value: unknown, ancestors?: Set<object>): value is JsonValue;
export declare function isPreNarrativeUiRecord(input: unknown): input is PreNarrativeUiRecord;
