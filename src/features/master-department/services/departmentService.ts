import { api } from '@/lib/api';
import type { Department, DepartmentInput } from '../types';

export interface DepartmentFilters {
  search?: string;
  status?: 'ALL' | 'ACTIVE' | 'INACTIVE';
  businessUnit?: string;
}

function buildQuery(filters: DepartmentFilters): string {
  const params = new URLSearchParams();

  if (filters.search?.trim()) params.set('search', filters.search.trim());
  if (filters.status && filters.status !== 'ALL') {
    params.set('status', filters.status);
  }
  if (filters.businessUnit && filters.businessUnit !== 'ALL') {
    params.set('businessUnit', filters.businessUnit);
  }

  const query = params.toString();
  return query ? `?${query}` : '';
}

export const departmentService = {
  getAll(filters: DepartmentFilters = {}): Promise<Department[]> {
    return api.get<Department[]>(`/departments${buildQuery(filters)}`);
  },

  getActive(publicOnly = false): Promise<Department[]> {
    return api.get<Department[]>(
      publicOnly ? '/public/master-departments' : '/departments/active',
      { auth: !publicOnly }
    );
  },

  create(input: DepartmentInput): Promise<Department> {
    return api.post<Department>('/departments', input);
  },

  update(id: string, input: DepartmentInput): Promise<Department> {
    return api.put<Department>(
      `/departments/${encodeURIComponent(id)}`,
      input
    );
  },

  remove(id: string): Promise<{ message: string }> {
    return api.delete<{ message: string }>(
      `/departments/${encodeURIComponent(id)}`
    );
  },
};
