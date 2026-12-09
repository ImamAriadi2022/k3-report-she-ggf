export { IncidentListPage } from './pages/IncidentListPage';
export { IncidentCreatePage } from './pages/IncidentCreatePage';
export { IncidentDetailPage } from './pages/IncidentDetailPage';
export { IncidentDashboardPage } from './pages/IncidentDashboardPage';
export { DynamicIncidentForm } from './components/DynamicIncidentForm';
export { useIncidents } from './hooks/useIncidents';
export {
  INCIDENT_ANALYTICS,
  INCIDENT_ANALYTICS_AREAS,
  INCIDENT_ANALYTICS_TODAY,
  SEVERITY_META,
} from './mocks/incidentAnalyticsData';
export type {
  IncidentAnalyticsRecord,
  DamageSeverity,
} from './mocks/incidentAnalyticsData';
export type {
  Incident,
  IncidentType,
  IncidentStatus,
  VictimDocuments,
} from './types';
