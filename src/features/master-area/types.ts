export interface MasterArea {
  id: string;
  areaCode: string;
  areaName: string;
  location: string;
  k3RepName: string;
  k3RepNik: string;
  k3RepEmail: string;
  status: 'ACTIVE' | 'INACTIVE';
  updatedAt: string;
}

export interface MasterAreaFormInput {
  areaCode: string;
  areaName: string;
  location: string;
  k3RepName: string;
  k3RepNik: string;
  k3RepEmail: string;
  status: 'ACTIVE' | 'INACTIVE';
}
