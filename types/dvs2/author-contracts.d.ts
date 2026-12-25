import type { ExtensionControllerDefinition, ExtensionDefinition, ExtensionHelper, CapsuleKind, ReadonlyJsonValue, MaybePromise, StageName as RuntimeStageName, StageContext as RuntimeContext, StageHelper, LorebookEntry, ModelRequestDraft as RuntimeRequestDraft, UserTaskAvailability } from './types';
import type { DvsAuthorDisplay } from './author-display';
export type { DvsAuthorDisplayContext, DvsAuthorMountContext, DvsAuthorCapsuleDisplay, DvsAuthorDisplay, } from './author-display';
export type DvsOptionalBuiltin = 'plot_plan' | 'tables_opt' | 'pre_narr_ui' | 'memory' | 'story';
export type DvsBuiltin = DvsOptionalBuiltin | 'tables' | 'lb_opt' | 'dvs_pre' | 'dvs_post_update';
export type DvsAuthorHelper = ExtensionHelper;
type StageName = Exclude<RuntimeStageName, 'preReq' | 'preResp'>;
export type ModelRequestDraft = Pick<RuntimeRequestDraft, 'data' | 'task'>;
export type ExtensionDependencies = Pick<NonNullable<ExtensionControllerDefinition['dependencies']>, StageName>;
export type { DvsAuthorEjs, DvsAuthorTemplateContext, DvsMacro } from './author-templates';
export type StageContext<S extends StageName, C = unknown> = Omit<RuntimeContext<S, C>, 'helper'> & {
    readonly helper: Pick<StageHelper, 'signal' | 'assertCurrent' | 'char' | 'chat'> & {
        readLorebook(): Promise<LorebookEntry[]>;
    };
};
export interface DvsAuthorController {
    collectPre?(ctx: StageContext<'collect'>): MaybePromise<void>;
    collectPost?(ctx: StageContext<'collect'>, availability: UserTaskAvailability): MaybePromise<void>;
    userReqPre?(ctx: StageContext<'userReq'>, request: ModelRequestDraft): MaybePromise<void>;
    userRespPost?(ctx: StageContext<'userResp'>, data: unknown): MaybePromise<void>;
    aiReqPre?(ctx: StageContext<'aiReq'>, request: ModelRequestDraft): MaybePromise<void>;
    aiRespPost?(ctx: StageContext<'aiResp'>, data: unknown): MaybePromise<void>;
}
export interface DvsAuthorExtension extends Pick<ExtensionDefinition, 'key' | 'default_config' | 'dvsTableOptions' | 'migrations'> {
    readonly display?: DvsAuthorDisplay;
    readonly ejs?: import('./author-templates').DvsAuthorEjs;
    readonly controller?: {
        readonly dependencies?: ExtensionDependencies;
        readonly allowFailure?: boolean | readonly Exclude<import('./types').PluginStep, 'preReq.pre' | 'preResp.post'>[];
        new (helper: DvsAuthorHelper): DvsAuthorController;
        summarize?(type: CapsuleKind, data: ReadonlyJsonValue): string | undefined;
    };
}
