import type { JSONSchema7 } from '../vendor/json-schema';
import type { ModelResponse } from './model-request';
import type { DvsPreNarrativeModelRequest } from './ext/pre_narr_ui/contracts';
import type { StoryModelRecord } from './request-errors';
export interface StoryRequestDiagnostics {
    stage: string;
    onRecord?(record: StoryModelRecord): void;
}
export type StoryModelResponse = ModelResponse & {
    finish?(error?: unknown): void;
};
export interface PreparedPreNarrativeModelRequest {
    messages: {
        role: 'system' | 'user' | 'assistant';
        content: string;
    }[];
    configId?: string;
    raw?: boolean;
    outputFormat: 'text' | 'json_object' | 'json_schema';
    schema?: JSONSchema7;
    diagnostics?: StoryRequestDiagnostics;
}
export declare function preparePreNarrativeModelRequest(request: DvsPreNarrativeModelRequest): PreparedPreNarrativeModelRequest;
export declare function requestPreNarrativeModel(request: DvsPreNarrativeModelRequest, signal: AbortSignal, send: (request: PreparedPreNarrativeModelRequest, signal: AbortSignal) => Promise<StoryModelResponse>, diagnostics?: StoryRequestDiagnostics): Promise<StoryModelResponse>;
