import { api } from '@/lib/api';
import type {
  CreateIncidentInput,
  IncidentDocumentation,
  Incident,
  IncidentType,
  VictimDocuments,
} from '../types';

export const incidentService = {
  getAll(): Promise<Incident[]> {
    return api.get<Incident[]>('/incidents');
  },

  getById(id: string): Promise<Incident> {
    return api.get<Incident>(`/incidents/${id}`);
  },

  create(input: CreateIncidentInput, guest = false): Promise<Incident> {
    return api.post<Incident>(
      guest ? '/public/incidents' : '/incidents',
      input,
      { auth: !guest }
    );
  },

  approve(
    id: string,
    payload: {
      incidentType: IncidentType;
      causeType: string;
      causeNotes: string;
      approverName: string;
    }
  ): Promise<Incident> {
    return api.post<Incident>(`/incidents/${id}/approve`, payload);
  },

  updateVictimDocs(
    id: string,
    updates: Pick<VictimDocuments, 'mapsLocation' | 'policeReportFileName'>
  ): Promise<Incident> {
    return api.patch<Incident>(
      `/incidents/${id}/victim-documents`,
      updates
    );
  },

  uploadPoliceReport(
    id: string,
    file: File
  ): Promise<{ fileName: string; url: string; uploadedAt?: string }> {
    const formData = new FormData();
    formData.append('file', file);
    return api.upload(`/incidents/${id}/police-report`, formData);
  },

  uploadDocuments(
    id: string,
    files: File[]
  ): Promise<IncidentDocumentation[]> {
    const formData = new FormData();
    files.forEach((file) => formData.append('photos[]', file));
    return api.upload(`/incidents/${id}/documents`, formData);
  },
};
