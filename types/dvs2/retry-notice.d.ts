import type { ModelMessage } from './model-request';
import type { TaskMap } from './types';
export declare class ModelOutputError extends Error {
    readonly retryNotice: string;
    readonly taskKey?: string | undefined;
    constructor(message: string, retryNotice?: string, taskKey?: string | undefined, options?: ErrorOptions);
}
export interface RetryNotice {
    text: string;
    taskKey?: string;
}
export declare function modelRetryNotice(error: unknown, tasks?: TaskMap, failedExtension?: string): RetryNotice | undefined;
export declare function messagesWithRetryNotice(messages: readonly ModelMessage[], notice?: RetryNotice): readonly ModelMessage[];
