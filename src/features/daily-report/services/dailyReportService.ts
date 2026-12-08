import { api } from '@/lib/api';
import type { DailyReport, DailyReportInput } from '../types';

export const dailyReportService = {
  getAll(): Promise<DailyReport[]> {
    return api.get<DailyReport[]>('/daily-reports', { auth: false });
  },

  getById(id: string): Promise<DailyReport> {
    return api.get<DailyReport>(`/daily-reports/${id}`, { auth: false });
  },

  create(input: DailyReportInput): Promise<DailyReport> {
    return api.post<DailyReport>('/daily-reports', input);
  },

  update(id: string, input: DailyReportInput): Promise<DailyReport> {
    return api.put<DailyReport>(`/daily-reports/${id}`, input);
  },

  remove(id: string): Promise<{ message: string }> {
    return api.delete<{ message: string }>(`/daily-reports/${id}`);
  },
};
