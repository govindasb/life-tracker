export type TabKey = 'home' | 'habits' | 'food' | 'expenses' | 'diary' | 'voice';

export interface ModuleSummaryDto {
  key: Exclude<TabKey, 'home'>;
  name: string;
  phase: string;
  status: string;
}

export interface SystemStatusDto {
  application: string;
  status: string;
  databaseConnected: boolean;
  databaseName: string;
  serverDate: string;
  timestamp: string;
  modules: ModuleSummaryDto[];
}

export class SystemStatusModel {
  public readonly application: string;
  public readonly status: string;
  public readonly databaseConnected: boolean;
  public readonly databaseName: string;
  public readonly serverDate: string;
  public readonly modules: ModuleSummaryDto[];

  constructor(dto: SystemStatusDto) {
    this.application = dto.application;
    this.status = dto.status;
    this.databaseConnected = dto.databaseConnected;
    this.databaseName = dto.databaseName;
    this.serverDate = dto.serverDate;
    this.modules = dto.modules;
  }

  public get isHealthy(): boolean {
    return this.status === 'UP' && this.databaseConnected;
  }
}
