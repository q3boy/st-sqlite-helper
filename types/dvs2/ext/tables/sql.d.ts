import type { SqlValue } from '../../../vendor/sqljs';
export declare function quoteIdentifier(value: string): string;
export declare function sqlLiteral(value: string | number | null | Uint8Array): string;
export declare function captureValue(value: unknown): SqlValue;
export declare function copyValues(values: Record<string, SqlValue>): Record<string, SqlValue>;
export declare function sameValue(a: SqlValue | undefined, b: SqlValue | undefined): boolean;
