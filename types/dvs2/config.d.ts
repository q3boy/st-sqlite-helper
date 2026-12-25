export type OutputFormat = 'text' | 'json_schema' | 'json_object';
export type SecretAction = {
    kind: 'keep';
} | {
    kind: 'replace';
    value: string;
} | {
    kind: 'clear';
};
export interface ModelParameters {
    apiUrl: string;
    model: string;
    outputFormat: OutputFormat;
    stream: boolean;
    maxTokens: number;
    temperature: number;
    frequencyPenalty: number;
    presencePenalty: number;
    topP: number;
    topK: number;
    aiMinimumLength: number;
    maxAttempts: number;
    retryIntervalMs: number;
    requestTimeoutSeconds: number;
    excludeBody: string;
    extraHeaders: string;
    extraBody: Record<string, unknown>;
}
export interface ModelHistoryConfig {
    historyCount: number;
    cacheOptimization: boolean;
}
/** 请求快照包含本次用途的历史设置，命名模型只保存接口和生成参数。 */
export interface DvsConfig extends ModelParameters {
    historyCount: number;
    cacheOptimization?: boolean;
}
export declare const DEFAULT_MODEL_PARAMETERS: ModelParameters;
export declare const DEFAULT_DVS_CONFIG: DvsConfig;
export interface RequestSnapshot {
    config: DvsConfig;
    key: string;
    assertCurrent(): void | Promise<void>;
}
export declare function parseExtraHeaders(text: string): Record<string, string>;
export declare function excludedFields(text: string): string[];
export declare function readModelConfig(value: Partial<DvsConfig>): DvsConfig;
