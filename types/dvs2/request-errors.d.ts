import type { RequestSnapshot } from './config';
export interface DvsRequestErrorContext {
    character?: string;
    chat?: string;
    messageId?: number;
}
export interface ModelRequestTrace {
    request?: unknown;
    response: {
        status?: number;
        statusText?: string;
        body?: string;
        finishReason?: string | null;
    };
}
export interface StoryModelRecord extends ModelRequestTrace {
    time: string;
    stage: string;
    reason?: string;
    context?: DvsRequestErrorContext;
    model: string;
}
export interface DvsRequestErrorRecord {
    id: number;
    time: string;
    purpose: 'preprocess' | 'input_inject' | 'variable' | 'memory_compression';
    attempt: number;
    stage: string;
    reason: string;
    context?: DvsRequestErrorContext;
    model: string;
    apiUrl: string;
    request: unknown;
    response: ModelRequestTrace['response'];
}
export declare const dvsRequestErrors: {
    getRecords(): readonly DvsRequestErrorRecord[];
    subscribe(listener: () => void): () => void;
    clear(): void;
};
export declare function createRequestErrorCapture(snapshot: RequestSnapshot, purpose: DvsRequestErrorRecord['purpose'], attempt: number, context?: DvsRequestErrorContext, onRecord?: (record: StoryModelRecord) => void): {
    trace: ModelRequestTrace;
    record(error: unknown, stage: string): void;
};
