export interface MasterAreaBoundaryPoint {
  lat: number;
  lng: number;
}

export interface MasterArea {
  id: string;
  areaCode: string;
  areaName: string;
  location: string;
  latitude?: number | null;
  longitude?: number | null;
  description?: string | null;
  boundary?: MasterAreaBoundaryPoint[];
  k3RepName: string;
  k3RepNik: string;
  k3RepEmail: string;
  status: 'ACTIVE' | 'INACTIVE';
  isActive?: boolean;
  updatedAt: string;
}

export interface MasterAreaFormInput {
  areaCode: string;
  areaName: string;
  location: string;
  latitude: number | null;
  longitude: number | null;
  description: string;
  boundary?: MasterAreaBoundaryPoint[];
  k3RepName: string;
  k3RepNik: string;
  k3RepEmail: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface AreaEntryInput {
  id?: string;
  areaCode: string;
  areaName: string;
  location: string;
}

export interface K3RepGroup {
  k3RepNik: string;
  k3RepName: string;
  k3RepEmail: string;
  status: 'ACTIVE' | 'INACTIVE';
  areas: MasterArea[];
}

export interface K3RepFormInput {
  k3RepName: string;
  k3RepNik: string;
  k3RepEmail: string;
  status: 'ACTIVE' | 'INACTIVE';
  areas: AreaEntryInput[];
}
