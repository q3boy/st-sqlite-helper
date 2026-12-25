import { DEFAULT_DVS_CONFIG, type DvsConfig, type ModelHistoryConfig, type ModelParameters, type SecretAction, type RequestSnapshot } from './config';
export { DEFAULT_DVS_CONFIG };
export type { DvsConfig, ModelParameters, SecretAction, RequestSnapshot };
import type { SharedService } from '../sdk/contracts';
import { type SecretState } from './secret-store';
import { type InputModelStage, type ModelConfigDraft, type ModelConfigLibrary, type ModelPurpose, type ModelRequestStage, type NamedModelConfig } from './model-config-contracts';
export declare function getModelConfigId(library: ModelConfigLibrary, purpose: ModelPurpose): string | null;
export declare function readPreviewHistoryConfig(settings: ConfigSettings, stage: ModelRequestStage): Promise<ModelHistoryConfig>;
/** Read the selected input model's legacy modes without resolving a request or a secret. */
export declare function readSavedInputFilterModes(settings: {
    readModelConfigs(): Promise<unknown>;
}): Promise<{
    worldbookFilterMode?: undefined;
    tableFilterMode?: undefined;
} | {
    worldbookFilterMode: unknown;
    tableFilterMode: unknown;
}>;
/** 配置同值比较忽略对象键顺序，保留数组顺序和 JSON 值。 */
export declare function stableConfigJson(value: unknown): string;
export interface ConfigStatus {
    library: ModelConfigLibrary;
    config: ModelParameters;
    secret: SecretState;
    saving: boolean;
    storageVersion: number;
}
export interface SaveResult {
    parameters: 'applied' | 'failed' | 'unconfirmed';
    secret: 'unchanged' | 'committed' | 'failed' | 'unconfirmed';
    message: string;
    details?: string;
}
export declare const isObject: (value: unknown) => value is Record<string, unknown>;
export declare function parseExtraBody(value: unknown): Record<string, unknown>;
export declare function fillDeepSeekBody(value: string): {
    text: string;
    replaced: boolean;
};
export declare function validateConfig(value: ModelParameters, allowIncomplete?: boolean): ModelParameters;
export interface ConfigSettings {
    readModelConfigs(): Promise<ModelConfigLibrary | undefined>;
    saveModelConfigs(library: ModelConfigLibrary): Promise<void>;
}
export declare function readLegacyModelLibrary(config: unknown): ModelConfigLibrary;
export declare function readModelConfigLibrary(value: unknown, { forSave }?: {
    forSave?: boolean | undefined;
}): ModelConfigLibrary;
export declare function createConfigController(settings: ConfigSettings, facade: SharedService): {
    getStatus: () => ConfigStatus;
    readSaved: () => Promise<ConfigStatus>;
    resolveSaved: (purpose: ModelPurpose, configId?: string) => Promise<NamedModelConfig>;
    getRequestSnapshot: (draft: ModelParameters, action: SecretAction, purpose?: 'generation' | 'models', configId?: string, history?: ModelHistoryConfig) => Promise<RequestSnapshot>;
    getSavedRequestSnapshot(purpose: ModelPurpose, configId?: string): Promise<RequestSnapshot>;
    captureInputModels(): Promise<{
        historyConfig: (stage: InputModelStage) => ModelHistoryConfig;
        readSnapshot(stage: InputModelStage): Promise<RequestSnapshot>;
    }>;
    getSecretState(id: string): Promise<SecretState>;
    createDraft(): ModelConfigDraft;
    editDraft(id: string): ModelConfigDraft;
    copyDraft(id: string): Promise<ModelConfigDraft>;
    saveModel(draft: ModelConfigDraft): Promise<SaveResult>;
    deleteModel(id: string): Promise<SaveResult>;
    saveSelections(selection: Partial<Pick<ModelConfigLibrary, 'variableConfigId' | 'inputInjectConfigId' | 'preprocessConfigId'>>): Promise<SaveResult>;
    saveHistory(change: {
        historyCount?: number;
        cacheOptimization?: Partial<Record<ModelPurpose, boolean>>;
    }): Promise<SaveResult>;
    storageChanged(): void;
    subscribe(listener: (status: ConfigStatus) => void): () => boolean;
    dispose(): void;
};
export type ConfigController = ReturnType<typeof createConfigController>;
