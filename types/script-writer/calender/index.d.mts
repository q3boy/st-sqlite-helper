export type CalendarId = 1 | 2 | 3 | 4 | 5 | 6;
export const calendars: Readonly<{zhuanxu:1; sifen:2; dayan:3; datong:4; shixian:5; modern:6}>;
export const termNames: readonly string[];

export interface CivilDate {
    year: number;
    month: number;
    day: number;
}
export type CivilDateInput = number | CivilDate | Date;
export interface CivilDateResult extends CivilDate {
    dayNumber: number;
    date: Date;
}
export interface SolarTerm extends CivilDateResult {
    name: string;
    fromTable: boolean;
}
export interface SolarTermStatus {
    today: SolarTerm | null;
    next: SolarTerm | null;
    daysUntilNext: number | null;
}
export interface LunarDate extends CivilDate {
    leap: boolean;
}
export type EraCalendar = CalendarId | "gregorian";
export interface EraDate {
    regime: string;
    era: string;
    eraYear: number;
    month: number;
    leap: boolean;
    day: number;
}
export interface TimeOfDay {
    hour: number;
    minute: number;
}
export interface StoryClockSettings {
    system: "gregorian" | keyof typeof calendars;
    clock: "24h" | "12h" | "historical" | "historical-ke" | "historical-shichen";
}
export interface CivilTime extends CivilDate, TimeOfDay {}
export interface StoryDateSettings extends StoryClockSettings {
    era: "ce" | "era" | "ruler";
    template: string;
}
export type StoryDateBranch = { regime: string } | { name: string; startDay: number; yearCalendar?: EraCalendar };
export interface Month {
    month: number;
    leap: boolean;
    start: number;
    days: number;
}
export interface EraRecord {
    regime: string;
    ruler: string;
    name: string;
    number: string;
    previous: string;
    previousNumber: string;
    changeMonth: string;
    earlier: string;
    source: string;
    note: string;
}
export interface EraChange {
    regime: string;
    ruler: string;
    previous: string;
    name: string;
    month: string;
    leap: string;
    day: string;
    westernYear: string;
    westernMonth: string;
    westernDay: string;
    precision: "year" | "month" | "day";
    source: string;
    note: string;
}

export interface CalendarLibrary {
    ageAt(settings: StoryDateSettings, today: number, birth: string | CivilDateInput, initialAge: number, regime: string, eras: readonly { name: string; startDay: number; endDay?: number; historicalRegime?: string }[]): number;
    openingEra(calendar: EraCalendar, description: string, openingDay?: number, effectiveDay?: number): {name:string; startDay:number; regime?:string};
    formatDateExample(settings: StoryDateSettings, dayNumber: number, branch?: StoryDateBranch): string;
    parseDate(settings: StoryDateSettings, text: string, branch?: StoryDateBranch): number;
    formatDateTimeExample(settings: StoryDateSettings, dayNumber: number, minuteNumber: number, branch?: StoryDateBranch): string;
    parseDateTime(settings: StoryDateSettings, text: string, branch?: StoryDateBranch): {dayNumber:number; minuteNumber:number};
    formatTime(settings: StoryClockSettings, minuteNumber: number): string;
    parseTime(settings: StoryClockSettings, text: string): number;
    formatTimeExample(settings: StoryClockSettings, minuteNumber: number): string;
    formatElapsedTime(minutes: number): string;
    dayOf(date: CivilDateInput): number;
    civil(date: CivilDateInput): CivilDateResult;
    minuteOfDay(time: TimeOfDay): number;
    timeOfDay(minuteNumber: number): TimeOfDay;
    toMinute(date: number | Date | (CivilDate & Partial<TimeOfDay>)): number;
    fromMinute(value: number): CivilTime & CivilDateResult;
    year(calendar: CalendarId, year: number): {fromTable:boolean; months:Month[]};
    terms(calendar: CalendarId, year: number): SolarTerm[];
    solarTermStatus(calendar: CalendarId, date: CivilDateInput): SolarTermStatus;
    solarTermsBetween(calendar: CalendarId, start: CivilDateInput, end: CivilDateInput): SolarTerm[];
    toGregorian(calendar: CalendarId, lunar: CivilDate & {leap?:boolean}): CivilDateResult;
    fromGregorian(calendar: CalendarId, date: CivilDateInput): LunarDate;
    toGregorianFromEra(calendar: EraCalendar, date: Omit<EraDate, "leap"> & {leap?:boolean}): CivilDateResult[];
    fromGregorianToEra(calendar: EraCalendar, input: {
        date: CivilDateInput; regime: string; style?: "era" | "ruler"; firstCandidate?: boolean;
    }): EraDate | undefined;
    eras(year: number, regime?: string): EraRecord[];
    eraChanges(year: number, regime?: string): EraChange[];
    civilEra(regime: string, date: CivilDateInput): {name:string; number:number} | undefined;
    eraYears(regime: string, name: string, number: number): number[];
}

export function openCalendar(bytes: BufferSource | WebAssembly.Module): Promise<CalendarLibrary>;
export function chineseNumber(n: number): string;
export function renderDateTemplate(template: string, system: StoryDateSettings["system"], era: StoryDateSettings["era"], name: string, year: number, local: Pick<LunarDate,"month"|"day"> & {leap?: boolean}): string;
