import type { Incident, IncidentAnalyticsRecord } from '../types';
import { severityFromDamageLevel } from '../severity';

export function toIncidentAnalyticsRecord(
  incident: Incident
): IncidentAnalyticsRecord {
  const reporterType =
    incident.reporterType === 'GUEST' ||
    incident.reporterId === 'guest' ||
    incident.reporterNik === 'TAMU'
      ? 'GUEST'
      : 'EMPLOYEE';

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
    reporterKey:
      reporterType === 'GUEST'
        ? `guest:${incident.reporterNik || incident.reporterName}`
        : `employee:${incident.reporterId || incident.reporterNik || incident.reporterName}`,
    reporterType,
    incidentType: incident.incidentType,
    status: incident.status,
    severity: severityFromDamageLevel(incident.unitInfo?.damageLevel),
  };
}
