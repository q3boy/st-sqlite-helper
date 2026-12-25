import type { JsonValue } from '../../../core/binds';
import type { JSONSchema7 } from '../../../vendor/json-schema';
import type { DvsPreNarrativeContext } from '../pre_narr_ui/contracts';
import type { InteractionContext, InteractionModelConfigs } from '../../interaction-context';
export type StoryPromptTime = {
    date: string;
    time: string;
    day?: number;
    minute?: number;
};
export type StoryBackgroundLine = {
    name: string;
    kind: 'story' | 'character';
    content: string;
};
/** 只取入场时已有的事件事实。时间已按工程历法和事件当时的纪年展开。 */
export type StoryBackgroundEvent = {
    name: string;
    status: '进行中' | '已完结';
    start?: string;
    progress?: string;
    end?: string;
    outcome?: string;
    record?: string;
};
export type StoryTurnStart = StoryPromptTime & {
    round: number;
    location: string;
    nextEra?: string;
    eraChangeOn?: string;
};
export type StoryInteractionDraft = {
    read(): JsonValue | undefined;
    write(data: JsonValue): void;
    clear(): void;
};
export type StoryInteractionResult = {
    record: JsonValue;
    outcome: string;
    globalAnswers: Record<string, boolean>;
};
/** 归属用户消息。确认后的结果由该输入下的所有回复共用。 */
export type StoryInteraction = {
    id: string;
    key: string;
    name: string;
    storyNodeId: string;
    event: string;
    params: JsonValue;
    paragraphs?: Record<string, string>;
    start: StoryTurnStart;
    reInject?: true;
    result?: StoryInteractionResult;
};
export type StoryInteractionJudges = {
    expandTurn(text: string, vars: {
        topic: number;
        topicCount: number;
        round: number;
        totalRound: number;
    }, field?: string): Promise<string>;
    timeFormat?: {
        calendar: boolean;
        dateFormat: string;
        timeFormat: string;
    };
    resolveTime(value: string | StoryPromptTime, elapsedMinutes?: number): StoryPromptTime;
    questions(result?: JsonValue): Promise<{
        id: string;
        question: string;
    }[]>;
    judge(result: JsonValue, answers?: Record<string, boolean>): Promise<Omit<StoryInteractionResult, 'record'>>;
};
export type StoryInteractionContext = Omit<StoryInteraction, 'result' | 'paragraphs'> & InteractionModelConfigs & StoryInteractionJudges & InteractionContext & Pick<DvsPreNarrativeContext, 'cancel'> & {
    development?: boolean;
    personaName: string;
    draft: StoryInteractionDraft;
    complete(result: StoryInteractionResult): Promise<void>;
};
export type StoryInteractionComponent = {
    fullscreen?: boolean;
    recordLabel?: string;
    sceneName?(params: JsonValue, eventTitle: string): string;
    mount(container: HTMLElement, context: StoryInteractionContext): () => void;
    mountResult(container: HTMLElement, record: JsonValue, close: () => void, development?: boolean): () => void;
    toPrompt(record: JsonValue): string | Promise<string>;
    historyPrompt?(record: JsonValue, narrative: string): string;
};
export type StoryInteractionRegistration = {
    key: string;
    name: string;
    trigger: 'story';
    component: StoryInteractionComponent;
    paramsSchema?: JSONSchema7;
    dialogueViews?: readonly {
        name: string;
        themes: readonly {
            name: string;
        }[];
    }[];
    validateParams?(params: JsonValue): boolean;
    insist?: string;
    narrativeEntriesSkip?: readonly string[];
};
