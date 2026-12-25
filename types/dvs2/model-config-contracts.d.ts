import type { ModelParameters, SecretAction } from './config';
/** Saved parameters are account-wide; secrets are resolved in the current storage space. */
export interface NamedModelConfig {
    id: string;
    name: string;
    config: ModelParameters;
}
export interface ModelConfigLibrary {
    version: 2;
    historyCount: number;
    cacheOptimization: Record<ModelPurpose, boolean>;
    configs: NamedModelConfig[];
    variableConfigId: string | null;
    /** null follows variableConfigId; a string always refers to that exact configuration. */
    inputInjectConfigId: string | null;
    /** null follows inputInjectConfigId, including its variable fallback. */
    preprocessConfigId: string | null;
}
export type ModelPurpose = 'variable' | 'input_inject' | 'preprocess';
export type InputModelStage = 'preReq' | 'userReq';
export type ModelRequestStage = InputModelStage | 'aiReq';
export declare const MODEL_PURPOSE_NAMES: Record<ModelPurpose, string>;
export declare const MODEL_STAGE_PURPOSES: {
    readonly aiReq: 'variable';
    readonly userReq: 'input_inject';
    readonly preReq: 'preprocess';
};
export interface ModelConfigDraft extends NamedModelConfig {
    /** A copied key stays in memory and is never rendered as password field text. */
    secretAction: SecretAction;
}
