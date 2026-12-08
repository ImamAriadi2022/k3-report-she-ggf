export type DailyTaskStatus = 'SELESAI' | 'PROGRES' | 'TERTUNDA';

export interface DailyReportTask {
  id: string;
  timeSlot: string;
  activity: string;
  location: string;
  status: DailyTaskStatus;
}

export interface DailyReport {
  id: string;
  reportCode: string;
  reportDate: string;
  authorName: string;
  authorNik: string;
  department: string;
  shift: string;
  summary: string;
  tasks: DailyReportTask[];
  issues: string;
  nextDayPlan: string;
  createdAt: string;
  updatedAt: string;
}

export interface DailyReportInput {
  reportDate: string;
  authorName: string;
  authorNik: string;
  department: string;
  shift: string;
  summary: string;
  tasks: DailyReportTask[];
  issues: string;
  nextDayPlan: string;
}
