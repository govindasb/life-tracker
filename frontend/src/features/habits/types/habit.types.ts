export type HabitPolarity = 'POSITIVE' | 'NEGATIVE';

export interface HabitSummaryDto {
  id: number;
  habitKey: string;
  displayName: string;
  polarity: HabitPolarity;
  sortOrder: number;
  active: boolean;
  loggedToday: boolean;
  todayCompleted: boolean | null;
}

export interface HabitLogEntryDto {
  logDate: string;
  completed: boolean;
}

export interface HabitStatsDto {
  currentStreak: number;
  bestStreak: number;
  loggedDays: number;
  winDays: number;
  winRatePct: number;
}

export interface HabitHeatmapDto {
  habit: HabitSummaryDto;
  year: number;
  availableYears: number[];
  today: string;
  lockedForToday: boolean;
  todayCompleted: boolean | null;
  stats: HabitStatsDto;
  logs: HabitLogEntryDto[];
}

export interface CreateHabitInput {
  displayName: string;
  polarity: HabitPolarity;
  habitKey?: string;
}

export interface LogTodayInput {
  completed: boolean;
  attested: boolean;
}

export class HabitSummaryModel {
  public readonly id: number;
  public readonly habitKey: string;
  public readonly displayName: string;
  public readonly polarity: HabitPolarity;
  public readonly sortOrder: number;
  public readonly active: boolean;
  public readonly loggedToday: boolean;
  public readonly todayCompleted: boolean | null;

  constructor(dto: HabitSummaryDto) {
    this.id = dto.id;
    this.habitKey = dto.habitKey;
    this.displayName = dto.displayName;
    this.polarity = dto.polarity;
    this.sortOrder = dto.sortOrder;
    this.active = dto.active;
    this.loggedToday = dto.loggedToday;
    this.todayCompleted = dto.todayCompleted;
  }

  public isWin(completed: boolean): boolean {
    return this.polarity === 'POSITIVE' ? completed : !completed;
  }

  public get todayStatusLabel(): string {
    if (!this.loggedToday || this.todayCompleted === null) {
      return 'Pending today';
    }
    return this.todayCompleted ? 'Logged: Yes' : 'Logged: No';
  }
}

export class HabitHeatmapModel {
  public readonly habit: HabitSummaryModel;
  public readonly year: number;
  public readonly availableYears: number[];
  public readonly today: string;
  public readonly lockedForToday: boolean;
  public readonly todayCompleted: boolean | null;
  public readonly stats: HabitStatsDto;
  public readonly logsByDate: Map<string, boolean>;

  constructor(dto: HabitHeatmapDto) {
    this.habit = new HabitSummaryModel(dto.habit);
    this.year = dto.year;
    this.availableYears = dto.availableYears;
    this.today = dto.today;
    this.lockedForToday = dto.lockedForToday;
    this.todayCompleted = dto.todayCompleted;
    this.stats = dto.stats;
    this.logsByDate = new Map(dto.logs.map((entry) => [entry.logDate, entry.completed]));
  }

  public get isCurrentYear(): boolean {
    return Number(this.today.slice(0, 4)) === this.year;
  }
}
