/** DVS 设置操作的短提示与按需查看的原因；不读取设置值或密钥。 */
export interface SettingsFeedback {
    message: string;
    details: string;
}
export declare function settingsFailureDetails(error: unknown, operation: string, step: string): string;
export declare function modelReadFailure(error: unknown, operation: string, next: string): SettingsFeedback;
export declare function settingsResultState(error: unknown): 'not-applied' | 'unconfirmed' | undefined;
