import { RotateCcw } from 'lucide-react';
import { Button, Card, CardContent, Input, Select } from '@/components/ui';
import type {
  DamageSeverity,
  IncidentMapFrequency,
  IncidentStatus,
} from '../../types';
import type { IncidentDashboardFilter } from './types';

interface IncidentDashboardFilterBarProps {
  filter: IncidentDashboardFilter;
  areaOptions: { value: string; label: string }[];
  onChange: (next: IncidentDashboardFilter) => void;
  onReset: () => void;
  showAdvancedFilters?: boolean;
}

export function IncidentDashboardFilterBar({
  filter,
  areaOptions,
  onChange,
  onReset,
  showAdvancedFilters = true,
}: IncidentDashboardFilterBarProps) {
  return (
    <Card className="sticky top-20 z-20 backdrop-blur">
      <CardContent className="p-4">
        <div
          className={`grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 ${
            showAdvancedFilters
              ? 'xl:grid-cols-7'
              : 'xl:grid-cols-5'
          } xl:items-end`}
        >
          <Select
            label="Area"
            value={filter.areaId}
            onChange={(e) => onChange({ ...filter, areaId: e.target.value })}
            options={[{ value: 'ALL', label: 'Semua Area' }, ...areaOptions]}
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
          {showAdvancedFilters && (
            <>
              <Select
                label="Tingkat Keparahan"
                value={filter.severity}
                onChange={(e) =>
                  onChange({
                    ...filter,
                    severity: e.target.value as DamageSeverity | 'ALL',
                  })
                }
                options={[
                  { value: 'ALL', label: 'Semua Tingkat' },
                  { value: 'RINGAN', label: 'Ringan' },
                  { value: 'SEDANG', label: 'Sedang' },
                  { value: 'PARAH', label: 'Parah' },
                ]}
              />
              <Select
                label="Frekuensi Area"
                value={filter.frequency}
                onChange={(e) =>
                  onChange({
                    ...filter,
                    frequency: e.target.value as IncidentMapFrequency,
                  })
                }
                options={[
                  { value: 'ALL', label: 'Semua Frekuensi' },
                  { value: 'HIGH', label: 'Sering (≥3)' },
                  { value: 'MEDIUM', label: 'Sedang (2)' },
                  { value: 'LOW', label: 'Jarang (1)' },
                ]}
              />
            </>
          )}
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
