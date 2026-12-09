export { IncidentListPage } from './pages/IncidentListPage';
export { IncidentCreatePage } from './pages/IncidentCreatePage';
export { IncidentDetailPage } from './pages/IncidentDetailPage';
export { IncidentDashboardPage } from './pages/IncidentDashboardPage';
export { DynamicIncidentForm } from './components/DynamicIncidentForm';
export { useIncidents } from './hooks/useIncidents';
export { toIncidentAnalyticsRecord } from './utils/analytics';
export {
  SEVERITY_META,
  SEVERITY_RANK,
  severityFromDamageLevel,
} from './severity';
export type {
  IncidentAnalyticsRecord,
  DamageSeverity,
  IncidentMapFrequency,
  IncidentMapHotspot,
  IncidentMapResponse,
  IncidentMapSummary,
} from './types';
export type {
  Incident,
  IncidentType,
  IncidentStatus,
  VictimDocuments,
} from './types';
