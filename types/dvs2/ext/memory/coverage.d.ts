import type { MemorySnapshot } from './contracts';
export type RecentMemory = Pick<MemorySnapshot, '楼层摘要' | '阶段总结'>;
export declare function recentMemoryAt(snapshot: RecentMemory, floor: number): {
    layer: 'floor';
    digest: import("./contracts").L1FloorDigest;
    stage?: undefined;
} | {
    digest?: undefined;
    layer: 'stage';
    stage: import("./contracts").L2StageSummary;
} | undefined;
export type MemoryCoverage = NonNullable<ReturnType<typeof recentMemoryAt>> | {
    layer: 'background';
    text: string;
} | {
    layer: 'none';
};
export declare function memoryCoverage(snapshot: MemorySnapshot | undefined, floor: number): MemoryCoverage;
