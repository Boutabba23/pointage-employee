
export type DayStatus = 'WORK' | 'REST';

export interface Agent {
  id: string;
  name: string;
}

export interface DayRecord {
  date: string; // ISO format
  status: DayStatus;
}

export interface AttendanceData {
  [agentId: string]: {
    [dateStr: string]: DayStatus;
  };
}
