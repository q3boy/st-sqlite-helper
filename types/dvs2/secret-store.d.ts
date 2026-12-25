import type { DatabasePort, SharedService } from '../sdk/contracts';
import type { MutationResult } from '../core/database';
import type { SecretAction } from './config';
export type SecretState = {
    state: 'present' | 'absent' | 'unavailable';
    message?: string;
};
export declare const LEGACY_MODEL_CONFIG_ID = "legacy-variable";
export declare function createSecretStore(facade: SharedService): {
    validateAction: (action: SecretAction) => void;
    capture: (configId?: string) => Promise<{
        port: DatabasePort;
        assertCurrent: () => void;
        checkCurrent: () => Promise<void>;
        exists: () => Promise<boolean>;
        read: () => Promise<string>;
        selectedTable: string;
        keyPredicate: string;
        keyBinds: import("../core/binds").SerializedSqlBinds | undefined;
    }>;
    readState(configId?: string): Promise<SecretState>;
    change(action: Exclude<SecretAction, {
        kind: 'keep';
    }>, configId?: string): Promise<MutationResult>;
};
