export interface PortInfo {
  pid: number;
  port: number;
  protocol: string;
  process_name: string;
  process_path: string;
  state: string;
}

export interface KillResult {
  success: boolean;
  message: string;
}

export interface MonitoredPort {
  pid: number;
  port: number;
  processName: string;
  addedAt: number;
}

export type SortField = 'port' | 'process_name' | 'pid' | 'state';
export type SortDirection = 'asc' | 'desc';

export interface SortConfig {
  field: SortField;
  direction: SortDirection;
}
