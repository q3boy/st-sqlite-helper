import type { JsonValue } from '../core/binds';
import type { StageContextData } from './types';
import { type ConfigSettings } from './model-library';
import type { DvsPreNarrativeContext, DvsPreNarrativeModelRequest, DvsPreNarrativePrompt } from './ext/pre_narr_ui/contracts';
import { type RecentMemory } from './ext/memory/coverage';
import { type PreparedPreNarrativeModelRequest, type StoryModelResponse, type StoryRequestDiagnostics } from './interaction-request';
type ModelChoice = {
    id: string;
    name: string;
};
export interface InteractionModelConfigs {
    getModelConfigs(): Promise<{
        configs: ModelChoice[];
        preReq?: ModelChoice;
        selected?: string;
    }>;
    selectModelConfig(id?: string): Promise<void>;
    openModelConfig(id?: string): Promise<void>;
}
export interface InteractionModelSettings extends Pick<ConfigSettings, 'readModelConfigs'> {
    readInteractionModel(charDbId: string): string | undefined;
    saveInteractionModel(charDbId: string, id?: string): Promise<void>;
}
export declare function interactionModelConfigs(settings: InteractionModelSettings | undefined, charDbId: string | undefined, open: (id?: string) => Promise<void>, assertCurrent: () => void): InteractionModelConfigs;
export interface InteractionServices {
    materials(ctx: Pick<StageContextData, 'payload'>): Promise<PreNarrativeMaterials>;
    requestModel(request: PreparedPreNarrativeModelRequest, signal: AbortSignal): Promise<StoryModelResponse>;
}
export type InteractionContext = Pick<DvsPreNarrativeContext, 'signal' | 'worldbook' | 'userInput' | 'prompt'> & {
    requestModel(request: DvsPreNarrativeModelRequest, diagnostics?: StoryRequestDiagnostics): Promise<StoryModelResponse>;
};
export declare function withInteractionContext<T>(ctx: Pick<StageContextData, 'helper' | 'payload'>, services: InteractionServices, plot: JsonValue, run: (context: InteractionContext) => Promise<T>): Promise<T>;
export interface PreNarrativeMaterials {
    userInput: string;
    prevNarrative: string;
    historyNarrative: readonly {
        floorid: number;
        text: string;
        tool?: boolean;
    }[];
    recentMemory?(): RecentMemory;
    expandData(text: string): string;
}
export declare function createPreNarrativePrompt(options: {
    plotPlan: JsonValue | null;
    materials: PreNarrativeMaterials;
}): DvsPreNarrativePrompt;
export {};
