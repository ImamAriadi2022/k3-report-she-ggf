import { api } from '@/lib/api';
import type { CapaItem } from '@/features/capa/types';
import type { CreateInspectionInput, InspectionReport } from '../types';

export const inspectionService = {
  getAll(): Promise<InspectionReport[]> {
    return api.get<InspectionReport[]>('/inspections');
  },

  getById(id: string): Promise<InspectionReport> {
    return api.get<InspectionReport>(`/inspections/${id}`);
  },

  create(input: CreateInspectionInput): Promise<InspectionReport> {
    return api.post<InspectionReport>('/inspections', input);
  },

  update(
    id: string,
    input: Partial<CreateInspectionInput>
  ): Promise<InspectionReport> {
    return api.put<InspectionReport>(`/inspections/${id}`, input);
  },

  remove(id: string): Promise<{ message: string }> {
    return api.delete<{ message: string }>(`/inspections/${id}`);
  },

  createCapa(
    id: string,
    payload: {
      description: string;
      dueDate: string;
      department: string;
      priority?: 'HIGH' | 'MEDIUM' | 'LOW';
      createdBy?: string;
      actorRole?: string;
    }
  ): Promise<CapaItem> {
    return api.post<CapaItem>(`/inspections/${id}/capa`, payload);
  },
};
