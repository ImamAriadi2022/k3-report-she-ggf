import { RotateCcw } from 'lucide-react';
import { Button, Card, CardContent, Input, Select } from '@/components/ui';
import { INCIDENT_ANALYTICS_AREAS } from '../../mocks/incidentAnalyticsData';
import type { IncidentStatus } from '../../types';
import type { IncidentDashboardFilter } from './types';

interface IncidentDashboardFilterBarProps {
  filter: IncidentDashboardFilter;
  onChange: (next: IncidentDashboardFilter) => void;
  onReset: () => void;
}

export function IncidentDashboardFilterBar({
  filter,
  onChange,
  onReset,
}: IncidentDashboardFilterBarProps) {
  return (
    <Card className="sticky top-20 z-20 backdrop-blur">
      <CardContent className="p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
          <Select
            label="Area"
            value={filter.areaId}
            onChange={(e) => onChange({ ...filter, areaId: e.target.value })}
            options={[
              { value: 'ALL', label: 'Semua Area' },
              ...INCIDENT_ANALYTICS_AREAS.map((area) => ({
                value: area.id,
                label: area.name,
              })),
            ]}
          />
          <Select
            label="Status"
            value={filter.status}
            onChange={(e) =>
              onChange({
                ...filter,
                status: e.target.value as IncidentStatus | 'ALL',
              })
            }
            options={[
              { value: 'ALL', label: 'Semua Status' },
              { value: 'PENDING_APPROVAL', label: 'Menunggu Approval' },
              { value: 'APPROVED', label: 'Approved' },
            ]}
          />
          <Input
            label="Start Date"
            type="date"
            value={filter.dateFrom}
            onChange={(e) => onChange({ ...filter, dateFrom: e.target.value })}
          />
          <Input
            label="End Date"
            type="date"
            value={filter.dateTo}
            onChange={(e) => onChange({ ...filter, dateTo: e.target.value })}
          />
          <Button variant="outline" onClick={onReset} className="h-12">
            <RotateCcw className="h-4 w-4" />
            Reset Filter
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
