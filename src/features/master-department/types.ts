export interface Department {
  id: string;
  code: string | null;
  name: string;
  businessUnit: string;
  isActive: boolean;
  usersCount?: number;
  incidentsCount?: number;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface DepartmentInput {
  code?: string | null;
  name: string;
  businessUnit: string;
  isActive: boolean;
}

export const DEFAULT_BUSINESS_UNITS = [
  'Corporate',
  'Pabrik Canning',
  'Perkebunan',
  'Engineering',
  'Logistik',
  'Produksi',
];
