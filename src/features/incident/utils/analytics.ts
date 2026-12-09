import type { Incident, IncidentAnalyticsRecord } from '../types';
import { severityFromDamageLevel } from '../severity';

export function toIncidentAnalyticsRecord(
  incident: Incident
): IncidentAnalyticsRecord {
  const reporterType =
    incident.reporterType ??
    (incident.reporterId === 'guest' ? 'GUEST' : 'EMPLOYEE');

  return {
    id: incident.id,
    incidentCode: incident.incidentCode,
    incidentDate: incident.incidentDate,
    areaId: incident.areaId,
    areaName: incident.areaName,
    locationName: incident.areaLocation ?? incident.areaName,
    department:
      incident.reporterDepartment ??
      (reporterType === 'GUEST' ? 'Tamu / Non-Karyawan' : 'Tidak diketahui'),
    reporterName: incident.reporterName,
    reporterType,
    incidentType: incident.incidentType,
    status: incident.status,
    severity: severityFromDamageLevel(incident.unitInfo?.damageLevel),
  };
}
